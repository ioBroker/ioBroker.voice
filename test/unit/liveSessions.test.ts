import assert from 'node:assert/strict';

import { createCorrector } from '../../src/lib/corrections';
import type { EngineResult } from '../../src/lib/engine';
import { LiveSessions } from '../../src/lib/liveSessions';
import { routedLanguages } from '../../src/lib/modelLanguages';
import { ModelRouting } from '../../src/lib/modelRouting';
import type { JobResult } from '../../src/lib/scheduler';
import { ModelDownloadingError } from '../../src/lib/tinyasrPacks';
import { Transcriber, type EngineLike } from '../../src/lib/transcriber';
import { tone } from './helpers';

class FakeEngine implements EngineLike {
    public state: EngineLike['state'] = 'ready';
    public error = '';
    public threads = 2;
    public languages: (string | undefined)[] = [];

    public transcribe(pcm: Float32Array, _segments = false, language?: string): Promise<EngineResult> {
        this.languages.push(language);
        return Promise.resolve({ text: `io broker hat ${(pcm.length / 16000).toFixed(1)} sekunden`, inferenceMs: 5 });
    }
}

/** 16-bit PCM as base64, as the admin component sends it */
function pcm16(samples: Float32Array): string {
    const buffer = Buffer.alloc(samples.length * 2);
    samples.forEach((value, i) => buffer.writeInt16LE(Math.round(value * 32767), i * 2));
    return buffer.toString('base64');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Answer = Record<string, any>;

function create(options: { maxClients?: number; otherClients?: number; unavailable?: string; prepare?: () => Promise<void> } = {}): {
    live: LiveSessions;
    results: JobResult[];
    engine: FakeEngine;
} {
    const results: JobResult[] = [];
    const engine = new FakeEngine();
    const transcriber = new Transcriber({
        engine,
        corrector: createCorrector([{ replacement: 'ioBroker', variants: 'io broker' }]),
        maxAudioSeconds: 20,
        ffmpegPath: () => '',
        useHints: true,
        unavailable: () => options.unavailable,
        prepare: options.prepare,
        onResult: result => results.push(result),
    });
    const live = new LiveSessions({
        transcriber,
        session: { threshold: 0.008, interval: 1, silence: 0.5 },
        maxClients: options.maxClients ?? 2,
        languages: { default: 'de', list: ['de', 'ru'] },
        otherClients: () => options.otherClients ?? 0,
    });
    return { live, results, engine };
}

/** Polls until the session sends `done` or `error` */
async function finish(live: LiveSessions, id: string, events: Answer[]): Promise<Answer[]> {
    for (let i = 0; i < 100 && !events.some(event => event.type === 'done' || event.type === 'error'); i++) {
        await new Promise(resolve => setTimeout(resolve, 10));
        events.push(...(live.handle({ action: 'poll', id }).events as Answer[]));
    }
    return events;
}

describe('LiveSessions', () => {
    let live: LiveSessions | undefined;
    afterEach(() => live?.closeAll());

    it('recognizes the audio of admin with intermediate and final results', async () => {
        const context = create();
        live = context.live;
        const start = await live.handle({ action: 'start' });
        assert.equal(typeof start.id, 'string');
        assert.equal(start.sampleRate, 16000);
        assert.deepEqual(start.corrections, { enabled: true, rules: 1 });
        assert.equal(live.size, 1);

        const id = start.id as string;
        const speech = tone(1.2, 16000, 200, 0.3);
        const events: Answer[] = [];
        // in messages of 0.4 s, as the browser batches them
        let seq = 0;
        for (let i = 0; i < speech.length; i += 6400) {
            const answer = live.handle({ action: 'audio', id, seq: ++seq, pcm: pcm16(speech.slice(i, i + 6400)) });
            assert.equal(answer.error, undefined);
            events.push(...(answer.events as Answer[]));
        }
        events.push(...(live.handle({ action: 'stop', id, seq: ++seq }).events as Answer[]));
        await finish(live, id, events);

        const finals = events.filter(event => event.type === 'transcript' && event.final);
        assert.equal(finals.length, 1);
        assert.equal(finals[0].text, 'ioBroker hat 1.2 sekunden');
        assert.equal(finals[0].rawText, 'io broker hat 1.2 sekunden');
        assert.equal(events.at(-1)!.type, 'done');
        assert.equal(context.results.length, 1, 'final results are reported');
        // the session is forgotten after its last events
        assert.equal(live.size, 0);
        assert.match(String(live.handle({ action: 'poll', id }).error), /ended/);
        assert.ok(
            context.engine.languages.every(language => language === undefined),
            'without a language the model gets none',
        );
    });

    it('gives the language of start to the model, a language it does not know not', async () => {
        for (const [language, expected] of [
            ['de-DE', 'de'],
            ['ja', undefined],
        ]) {
            const context = create();
            live = context.live;
            const id = (await live.handle({ action: 'start', language })).id as string;
            const events: Answer[] = [];
            events.push(...live.handle({ action: 'audio', id, seq: 1, pcm: pcm16(tone(1, 16000, 200, 0.3)) }).events);
            events.push(...(live.handle({ action: 'stop', id, seq: 2 }).events as Answer[]));
            await finish(live, id, events);
            assert.equal(events.at(-1)!.type, 'done');
            assert.ok(context.engine.languages.length > 0);
            assert.ok(
                context.engine.languages.every(value => value === expected),
                `${language}: ${context.engine.languages.join()}`,
            );
            live.closeAll();
        }
    });

    it('fails on a lost audio message and on invalid audio', async () => {
        live = create().live;
        const lost = (await live.handle({ action: 'start' })).id as string;
        const answer = live.handle({ action: 'audio', id: lost, seq: 2, pcm: pcm16(tone(0.1, 16000)) });
        assert.match((answer.events as Answer[])[0].message, /lost/);

        const invalid = (await live.handle({ action: 'start' })).id as string;
        const odd = live.handle({
            action: 'audio',
            id: invalid,
            seq: 1,
            pcm: Buffer.from([1, 2, 3]).toString('base64'),
        });
        assert.equal((odd.events as Answer[])[0].type, 'error');
        assert.equal(live.size, 0);
    });

    it('offers the languages of the table and uses the model of the chosen one', async () => {
        const routing = new ModelRouting({
            main: 'parakeet-tdt-0.6b-v3',
            rows: [{ language: 'de', model: 'tinyasr' }],
            systemLanguage: 'en',
            warn: text => assert.fail(text),
        });
        const prepared: (string | undefined)[] = [];
        const transcriber = new Transcriber({
            engine: new FakeEngine(),
            corrector: createCorrector([]),
            maxAudioSeconds: 20,
            ffmpegPath: () => '',
            useHints: true,
            // only the model of German is broken
            unavailable: language => (routing.modelFor(language) === 'tinyasr' ? 'TinyASR is broken' : undefined),
            prepare: language => {
                prepared.push(language);
                return Promise.resolve();
            },
            onResult: () => {},
        });
        live = new LiveSessions({
            transcriber,
            session: { threshold: 0.008, interval: 1, silence: 0.5 },
            maxClients: 2,
            languages: routedLanguages(routing, 'en'),
        });
        const { languages } = (await live.handle({ action: 'info' })) as Answer;
        assert.equal(languages.default, undefined);
        assert.deepEqual(languages.list, ['de']);
        assert.equal((await live.handle({ action: 'start', language: 'de' })).error, 'TinyASR is broken');
        assert.equal(typeof (await live.handle({ action: 'start' })).id, 'string');
        assert.deepEqual(prepared, [undefined]);
    });

    it('limits the live tests together with the test page', async () => {
        live = create({ maxClients: 2, otherClients: 1 }).live;
        assert.equal(typeof (await live.handle({ action: 'start' })).id, 'string');
        assert.match(String((await live.handle({ action: 'start' })).error), /at the same time/);
    });

    it('does not start while the model is not available', async () => {
        live = create({ unavailable: 'The model is being downloaded' }).live;
        assert.equal((await live.handle({ action: 'start' })).error, 'The model is being downloaded');
    });

    it('tells the languages and the progress while the model of one is downloaded', async () => {
        let error: Error | undefined = new ModelDownloadingError('ru', 40);
        live = create({ prepare: () => (error ? Promise.reject(error) : Promise.resolve()) }).live;
        assert.deepEqual(await live.handle({ action: 'info' }), { languages: { default: 'de', list: ['de', 'ru'] } });
        const waiting = await live.handle({ action: 'start', language: 'ru' });
        assert.equal(waiting.preparing, 40);
        assert.match(String(waiting.error), /is being downloaded/, 'callers that do not know "preparing" get an error');
        assert.equal(live.size, 0);
        error = new Error('no space');
        assert.deepEqual(await live.handle({ action: 'start', language: 'ru' }), { error: 'no space' });
        error = undefined;
        assert.equal(typeof (await live.handle({ action: 'start', language: 'ru' })).id, 'string');
    });

    it('cancels a session and rejects unknown actions', async () => {
        live = create().live;
        const id = (await live.handle({ action: 'start' })).id as string;
        assert.match(String(live.handle({ action: 'nope', id }).error), /Unknown action/);
        assert.deepEqual(live.handle({ action: 'cancel', id }), {});
        assert.equal(live.size, 0);
        assert.match(String(live.handle({ action: 'poll', id }).error), /ended/);
        assert.match(String(live.handle(null).error), /ended/);
    });
});
