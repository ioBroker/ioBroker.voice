import assert from 'node:assert/strict';

import { RequestError } from '../../src/lib/audio';
import { createCorrector } from '../../src/lib/corrections';
import { LiveSessions } from '../../src/lib/liveSessions';
import { CANARY, TINYASR } from '../../src/lib/modelFiles';
import { ModelRouting } from '../../src/lib/modelRouting';
import { Transcriber, type EngineLike } from '../../src/lib/transcriber';
import { tone } from './helpers';

/** Canary for everything, TinyASR for German, as `main.ts` connects them */
function create(unavailable: Partial<Record<string, string>> = {}): { transcriber: Transcriber; calls: string[] } {
    const calls: string[] = [];
    const engine = (id: string): EngineLike => ({
        state: 'ready',
        error: '',
        threads: 1,
        transcribe: (_pcm, _segments, language) => {
            calls.push(`${id}:${language}`);
            return Promise.resolve({ text: id, inferenceMs: 1 });
        },
    });
    const engines = { [CANARY.id]: engine(CANARY.id), [TINYASR.id]: engine(TINYASR.id) } as Record<string, EngineLike>;
    const routing = new ModelRouting({
        main: CANARY.id,
        rows: [{ language: 'de', model: TINYASR.id }],
        systemLanguage: 'ru',
        warn: text => assert.fail(text),
    });
    const transcriber = new Transcriber({
        engine: language => engines[routing.modelFor(language)],
        unavailable: language => unavailable[routing.modelFor(language)],
        corrector: createCorrector([]),
        maxAudioSeconds: 20,
        ffmpegPath: () => '',
        useHints: false,
    });
    return { transcriber, calls };
}

describe('Transcriber with a model per language', () => {
    const pcm = tone(0.5, 16000);

    it('sends each language to its model', async () => {
        const { transcriber, calls } = create();
        assert.equal((await transcriber.transcribePcm(pcm, { language: 'de' })).text, TINYASR.id);
        assert.equal((await transcriber.transcribePcm(pcm, { language: 'ru' })).text, CANARY.id);
        assert.equal((await transcriber.transcribePcm(pcm)).text, CANARY.id);
        assert.deepEqual(calls, ['tinyasr:de', 'canary-1b-v2:ru', 'canary-1b-v2:undefined']);
    });

    it('a model that is being downloaded does not block the languages of the other', async () => {
        const { transcriber } = create({ [CANARY.id]: 'downloading' });
        assert.equal((await transcriber.transcribePcm(pcm, { language: 'de' })).text, TINYASR.id);
        await assert.rejects(
            transcriber.transcribePcm(pcm, { language: 'ru' }),
            (error: RequestError) => error.status === 503,
        );
    });

    it('live recognition follows the language too', async () => {
        const { transcriber, calls } = create({ [CANARY.id]: 'downloading' });
        const live = new LiveSessions({
            transcriber,
            session: { threshold: 0.008, interval: 10, silence: 0.5 },
            maxClients: 2,
        });
        try {
            assert.deepEqual(await live.handle({ action: 'start', language: 'ru' }), { error: 'downloading' });
            const { id } = await live.handle({ action: 'start', language: 'de' });
            const samples = Buffer.alloc(pcm.length * 2);
            pcm.forEach((value, i) => samples.writeInt16LE(Math.round(value * 32767), i * 2));
            live.handle({ action: 'audio', id, seq: 1, pcm: samples.toString('base64') });
            live.handle({ action: 'stop', id, seq: 2 });
            await new Promise(resolve => setTimeout(resolve, 50));
            assert.deepEqual(calls, ['tinyasr:de']);
        } finally {
            live.closeAll();
        }
    });
});
