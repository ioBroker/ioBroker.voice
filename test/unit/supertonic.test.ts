import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { ModelSpec } from '../../src/lib/modelFiles';
import { inspectPiperWav } from '../../src/lib/piperTts';
import { normalizeText, splitText, supertonicLanguage } from '../../src/lib/supertonicText';
import {
    isSupertonicVoice,
    parseSupertonicRequest,
    pcmToWav,
    SUPERTONIC,
    SUPERTONIC_VOICES,
    SupertonicTts,
    type SupertonicOptions,
} from '../../src/lib/supertonicTts';
import { silentLog } from './helpers';

/** A fake synthesis process: one second of audio per request, crashes on "crash", fails on "fail" */
const FAKE_SCRIPT = `
let busy = 0;
process.on('message', message => {
    if (message.type === 'load') {
        process.send(message.modelDir ? { type: 'ready', loadMs: 5 } : { type: 'fatal', message: 'no model' });
    } else if (message.type === 'speak') {
        if (message.text === 'crash') process.exit(3);
        if (message.text === 'fail') return process.send({ type: 'error', id: message.id, message: 'failed' });
        if (message.text === 'nothing') return process.send({ type: 'audio', id: message.id, pcm: new Uint8Array(0), sampleRate: 1000, synthesisMs: 1 });
        busy++;
        const pcm = Buffer.alloc(2000);
        pcm.writeInt16LE(message.voice, 0);
        pcm.writeInt16LE(message.steps, 2);
        pcm.writeInt16LE(busy, 4);
        pcm.write(message.language, 6);
        setTimeout(() => {
            busy--;
            process.send({ type: 'audio', id: message.id, pcm, sampleRate: 1000, synthesisMs: 1 });
        }, 20);
    }
});
process.on('disconnect', () => process.exit(0));
`;

describe('Supertonic text', () => {
    it('knows the languages of the model', () => {
        assert.equal(supertonicLanguage('de-DE'), 'de');
        assert.equal(supertonicLanguage('RU'), 'ru');
        assert.equal(supertonicLanguage('zh-cn'), 'na');
        assert.equal(supertonicLanguage(undefined), 'na');
    });

    it('cleans a text', () => {
        assert.equal(normalizeText('Licht an 💡'), 'Licht an.');
        assert.equal(normalizeText('„Küche“ – ok!'), '"Küche" - ok!'.normalize('NFKD'));
        assert.equal(normalizeText('Der <b>Wert</b>'), 'Der b Wert b.');
        assert.equal(normalizeText('йод'), 'йод.'.normalize('NFKD'));
        assert.equal(normalizeText('💡 ...'), '');
    });

    it('splits a long text at sentences and loses nothing', () => {
        assert.deepEqual(splitText('Ja. Nein.', 'de'), ['Ja. Nein.']);
        const sentences = Array.from({ length: 20 }, (_, i) => `Das ist der Satz mit der Nummer ${i}.`);
        const parts = splitText(sentences.join(' '), 'de');
        assert.ok(parts.length > 1);
        assert.ok(parts.every(part => part.length <= 300 && part.endsWith('.')));
        assert.equal(parts.join(' '), sentences.join(' '));
        // one endless sentence, and one without any space
        const words = Array.from({ length: 150 }, (_, i) => `Wort${i}`).join(' ');
        assert.ok(splitText(words, 'de').every(part => part.length <= 300));
        assert.equal(splitText(words, 'de').join(' '), words);
        assert.equal(splitText('あ'.repeat(250), 'ja').join(''), 'あ'.repeat(250));
        assert.ok(splitText('あ'.repeat(250), 'ja').every(part => part.length <= 120));
    });
});

describe('Supertonic request', () => {
    const defaults = { voice: 'supertonic:F1', language: 'de', steps: 5 };

    it('has ten voices and a pinned model', () => {
        assert.equal(SUPERTONIC_VOICES.length, 10);
        // the order of voice.bin
        assert.equal(SUPERTONIC_VOICES[0].id, 'supertonic:F1');
        assert.equal(SUPERTONIC_VOICES[5].id, 'supertonic:M1');
        assert.match(SUPERTONIC.revision, /^[0-9a-f]{40}$/);
        assert.ok(SUPERTONIC.files.every(file => /^[0-9a-f]{64}$/.test(file.sha256)));
        assert.equal(isSupertonicVoice('de_DE-thorsten-low'), false);
    });

    it('takes the voice, the language and the speed of a message', () => {
        const request = parseSupertonicRequest(
            { text: ' Доброе  утро ', voice: 'supertonic:M2', language: 'ru-RU', steps: 8, lengthScale: 2 },
            defaults,
        );
        assert.deepEqual(request, {
            text: 'Доброе утро',
            voice: 6,
            voiceId: 'supertonic:M2',
            language: 'ru',
            steps: 8,
            speed: 0.525,
        });
        assert.equal(parseSupertonicRequest({ text: 'Hallo' }, defaults).language, 'de');
    });

    it('rejects wrong messages', () => {
        for (const message of [
            {},
            { text: ' ' },
            { text: 'x'.repeat(1001) },
            { text: 'a', voice: 'supertonic:X1' },
            { text: 'a', steps: 1 },
            { text: 'a', lengthScale: 3 },
            { text: 'a', format: 'mp3' },
        ]) {
            assert.throws(() => parseSupertonicRequest(message, defaults));
        }
    });
});

describe('SupertonicTts', () => {
    const file = Buffer.from('model');
    const model: ModelSpec = {
        repository: 'test/model',
        revision: 'abc',
        files: [{ name: 'a.onnx', size: file.length, sha256: createHash('sha256').update(file).digest('hex') }],
    };
    let dir: string;
    let script: string;
    const services: SupertonicTts[] = [];

    function create(options: Partial<SupertonicOptions> = {}): SupertonicTts {
        const service = new SupertonicTts({
            modelDir: dir,
            baseUrl: 'http://127.0.0.1:1',
            autoDownload: false,
            threads: 1,
            memoryCheck: false,
            unloadAfterMs: 0,
            language: 'de',
            steps: 5,
            log: silentLog,
            script,
            model,
            ...options,
        });
        services.push(service);
        return service;
    }

    before(async () => {
        dir = await mkdtemp(join(tmpdir(), 'supertonic-'));
        script = join(dir, 'fake.js');
        await writeFile(script, FAKE_SCRIPT);
        await writeFile(join(dir, 'a.onnx'), file);
    });
    afterEach(() => services.splice(0).forEach(service => service.close()));
    after(() => rm(dir, { recursive: true, force: true }));

    it('returns a WAV file like Piper and speaks one text after the other', async () => {
        const service = create();
        const [first, second] = await Promise.all([
            service.synthesize({ text: 'Привет', language: 'ru', voice: 'supertonic:M1' }, 'supertonic:F1'),
            service.synthesize({ text: 'Hallo', steps: 7 }, 'supertonic:F2'),
        ]);
        const wav = Buffer.from(first.audio, 'base64');
        assert.deepEqual(inspectPiperWav(wav, 1000), { sampleRate: 1000, durationMs: 1000 });
        assert.equal(first.durationMs, 1000);
        assert.equal(first.voice, 'supertonic:M1');
        assert.equal(wav.readInt16LE(44), 5);
        assert.equal(wav.toString('ascii', 50, 52), 'ru');
        const other = Buffer.from(second.audio, 'base64');
        assert.equal(other.readInt16LE(44), 1);
        assert.equal(other.readInt16LE(46), 7);
        assert.equal(other.readInt16LE(48), 1, 'only one text at a time');
        assert.equal(other.toString('ascii', 50, 52), 'de');
    });

    it('survives an error and a crash of the process', async () => {
        const service = create();
        await assert.rejects(service.synthesize({ text: 'fail' }, 'supertonic:F1'), /failed/);
        await assert.rejects(service.synthesize({ text: 'crash' }, 'supertonic:F1'), /exit code 3/);
        await assert.rejects(service.synthesize({ text: 'nothing' }, 'supertonic:F1'), /nothing to speak/);
        assert.equal((await service.synthesize({ text: 'Hallo' }, 'supertonic:F1')).sampleRate, 1000);
    });

    it('loads the model again after it was unloaded', async () => {
        const service = create({ unloadAfterMs: 30 });
        await service.synthesize({ text: 'Hallo' }, 'supertonic:F1');
        await new Promise(resolve => setTimeout(resolve, 150));
        assert.equal((service as unknown as { child: unknown }).child, null);
        await service.synthesize({ text: 'Hallo' }, 'supertonic:F1');
    });

    it('says that the model is missing if it must not be downloaded', async () => {
        const service = create({ modelDir: join(dir, 'none') });
        assert.equal((await service.listVoices())[0].installed, false);
        await assert.rejects(service.synthesize({ text: 'Hallo' }, 'supertonic:F1'), /missing/);
        assert.equal((await create().listVoices())[0].installed, true);
    });

    it('rejects waiting texts when the adapter stops', async () => {
        const service = create();
        const waiting = service.synthesize({ text: 'Hallo' }, 'supertonic:F1');
        setTimeout(() => service.close(), 5);
        await assert.rejects(waiting);
    });

    it('writes a valid WAV header', () => {
        assert.deepEqual(inspectPiperWav(pcmToWav(new Uint8Array(88200), 44100), 44100), {
            sampleRate: 44100,
            durationMs: 1000,
        });
    });
});
