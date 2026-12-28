import assert from 'node:assert/strict';
import { request as httpsRequest } from 'node:https';
import { connect } from 'node:net';
import { join } from 'node:path';

import WebSocket from 'ws';

import { ApiServer } from '../../src/lib/apiServer';
import { createCorrector } from '../../src/lib/corrections';
import type { EngineResult } from '../../src/lib/engine';
import type { JobResult } from '../../src/lib/scheduler';
import { ModelDownloadingError } from '../../src/lib/tinyasrPacks';
import { Transcriber, type EngineLike } from '../../src/lib/transcriber';
import { TEST_CERT, TEST_KEY } from './certificate';
import { makeWav, silentLog, tone } from './helpers';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (response: Response): Promise<any> => response.json();

class FakeEngine implements EngineLike {
    public state: EngineLike['state'] = 'ready';
    public error = '';
    public threads = 2;
    public calls: { samples: number; segments: boolean; language?: string }[] = [];

    public transcribe(pcm: Float32Array, segments = false, language?: string): Promise<EngineResult> {
        this.calls.push({ samples: pcm.length, segments, language });
        const seconds = pcm.length / 16000;
        return Promise.resolve({
            text: `io broker hat ${seconds.toFixed(1)} sekunden gehört`,
            segments: segments ? [{ text: 'io broker hat', start: 0.1, end: seconds }] : undefined,
            inferenceMs: 5,
        });
    }
}

async function startServer(
    apiKey = '',
    unavailable: () => string | undefined = () => undefined,
    optionalTls?: { key: string; cert: string },
    prepare?: (language?: string) => Promise<void>,
): Promise<{ server: ApiServer; engine: FakeEngine; base: string; results: JobResult[] }> {
    const engine = new FakeEngine();
    const results: JobResult[] = [];
    const transcriber = new Transcriber({
        engine,
        corrector: createCorrector([{ replacement: 'ioBroker', variants: 'io broker' }]),
        maxAudioSeconds: 20,
        ffmpegPath: () => '',
        useHints: true,
        unavailable,
        prepare,
        onResult: result => results.push(result),
    });
    const server = new ApiServer({
        bind: '127.0.0.1',
        port: 0,
        optionalTls,
        apiKey,
        testPage: true,
        publicDir: join(__dirname, '..', '..', 'public'),
        maxClients: 2,
        languages: { default: 'de', list: ['de', 'ru'] },
        session: { threshold: 0.008, interval: 1, silence: 0.5 },
        transcriber,
        modelId: 'parakeet-tdt-0.6b-v3',
        health: () => ({ ready: true, status: 'ready', threads: 2 }),
        log: silentLog,
    });
    await server.start();
    return { server, engine, base: `http://127.0.0.1:${server.address}`, results };
}

function form(file: Buffer, fields: Record<string, string> = {}): FormData {
    const data = new FormData();
    data.append('file', new Blob([file], { type: 'audio/wav' }), 'audio.wav');
    for (const [key, value] of Object.entries(fields)) {
        data.append(key, value);
    }
    return data;
}

describe('ApiServer', () => {
    let context: Awaited<ReturnType<typeof startServer>>;
    afterEach(async () => {
        await context?.server.stop();
    });

    it('answers /health and /v1/models', async () => {
        context = await startServer();
        const health = await json(await fetch(`${context.base}/health`));
        assert.equal(health.ready, true);
        assert.equal(health.auth, false);
        assert.equal(health.corrections.rules, 1);
        assert.deepEqual(health.languages, { default: 'de', list: ['de', 'ru'] });
        const models = await json(await fetch(`${context.base}/v1/models`));
        assert.equal(models.data[0].id, 'parakeet-tdt-0.6b-v3');
    });

    it('transcribes a WAV like the OpenAI API, with corrections', async () => {
        context = await startServer();
        const wav = makeWav([tone(2, 48000)], 48000);
        const response = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(wav, { model: 'whisper-1', language: 'de' }),
        });
        assert.equal(response.status, 200);
        assert.deepEqual(await json(response), { text: 'ioBroker hat 2.0 sekunden gehört' });
        assert.equal(context.engine.calls[0].samples, 32000);
        assert.equal(context.engine.calls[0].language, 'de', 'the language goes to the model (Canary uses it)');
        assert.equal(context.results[0].rawText, 'io broker hat 2.0 sekunden gehört');
    });

    it('supports response_format, prompt and raw audio bodies', async () => {
        context = await startServer();
        const wav = makeWav([tone(1, 16000)], 16000);
        const srt = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(wav, { response_format: 'srt', prompt: 'Sekunden, Gehört' }),
        });
        assert.equal(await srt.text(), '1\n00:00:00,100 --> 00:00:01,000\nioBroker hat\n');
        assert.equal(context.engine.calls[0].segments, true);
        assert.equal(context.engine.calls[0].language, undefined, 'no language: the system language');

        const text = await fetch(
            `${context.base}/v1/audio/transcriptions?response_format=text&prompt=Sekunden&language=ja`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'audio/wav' },
                body: wav,
            },
        );
        assert.equal(await text.text(), 'ioBroker hat 1.0 Sekunden gehört');
        assert.equal(context.engine.calls[1].language, undefined, 'a language the model does not know is ignored');
    });

    it('returns OpenAI errors', async () => {
        context = await startServer();
        const mp3 = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(Buffer.from('ID3 something')),
        });
        assert.equal(mp3.status, 415);
        assert.equal((await json(mp3)).error.code, 'unsupported_format');

        const long = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(makeWav([tone(25, 16000)], 16000)),
        });
        assert.equal(long.status, 413);

        const noFile = new FormData();
        noFile.append('model', 'x');
        const missing = await fetch(`${context.base}/v1/audio/transcriptions`, { method: 'POST', body: noFile });
        assert.equal(missing.status, 400);

        const format = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(makeWav([tone(1, 16000)], 16000), { response_format: 'xml' }),
        });
        assert.equal(format.status, 400);
        assert.equal((await fetch(`${context.base}/v1/nothing`)).status, 404);
    });

    it('answers 503 while the model is not available', async () => {
        context = await startServer('', () => 'The model is being downloaded (42 %)');
        const response = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            body: form(makeWav([tone(1, 16000)], 16000)),
        });
        assert.equal(response.status, 503);
        assert.match((await json(response)).error.message, /42 %/);
    });

    it('checks the API key', async () => {
        context = await startServer('secret-key');
        assert.equal((await fetch(`${context.base}/v1/models`)).status, 401);
        assert.equal(
            (await fetch(`${context.base}/v1/models`, { headers: { Authorization: 'Bearer wrong' } })).status,
            401,
        );
        assert.equal(
            (await fetch(`${context.base}/v1/models`, { headers: { Authorization: 'Bearer secret-key' } })).status,
            200,
        );
        // health needs no key, but tells that one is needed
        assert.equal((await json(await fetch(`${context.base}/health`))).auth, true);
    });

    it('serves the test page with a content security policy', async () => {
        context = await startServer();
        const page = await fetch(`${context.base}/`);
        assert.equal(page.status, 200);
        assert.match(page.headers.get('content-security-policy') || '', /default-src 'self'/);
        assert.match(await page.text(), /app\.js/);
        assert.equal((await fetch(`${context.base}/../io-package.json`)).status, 404);
    });

    it('streams microphone audio over the WebSocket', async () => {
        context = await startServer('stream-key');
        const socket = new WebSocket(`${context.base.replace('http', 'ws')}/audio`, { origin: context.base });
        const messages: { type: string; final?: boolean; text?: string; rawText?: string }[] = [];
        const done = new Promise<void>((resolve, reject) => {
            socket.on('message', raw => {
                const message = JSON.parse(raw.toString());
                messages.push(message);
                if (message.type === 'done') {
                    resolve();
                } else if (message.type === 'error') {
                    reject(new Error(message.message));
                }
            });
            socket.on('error', reject);
        });
        await new Promise(resolve => socket.once('open', resolve));
        socket.send(JSON.stringify({ type: 'hello', key: 'stream-key', language: 'ru' }));
        await new Promise(resolve => setTimeout(resolve, 50));
        assert.equal(messages[0].type, 'ready');
        const speech = tone(1.2, 16000, 200, 0.3);
        for (let i = 0; i < speech.length; i += 1600) {
            socket.send(Buffer.from(speech.slice(i, i + 1600).buffer));
        }
        socket.send(JSON.stringify({ type: 'stop' }));
        await done;
        const finals = messages.filter(message => message.type === 'transcript' && message.final);
        assert.equal(finals.length, 1);
        assert.equal(finals[0].text, 'ioBroker hat 1.2 sekunden gehört');
        assert.equal(context.results.length, 1, 'final results are reported');
        assert.ok(
            context.engine.calls.every(call => call.language === 'ru'),
            'the language of hello goes to the model',
        );
    });

    it('waits with ready until the model of the language is there', async () => {
        const asked: (string | undefined)[] = [];
        context = await startServer('', undefined, undefined, language => {
            asked.push(language);
            return asked.length === 1 ? Promise.reject(new ModelDownloadingError('ru', 40)) : Promise.resolve();
        });
        const socket = new WebSocket(`${context.base.replace('http', 'ws')}/audio`, { origin: context.base });
        const messages: { type: string; percent?: number }[] = [];
        const ready = new Promise<void>((resolve, reject) => {
            socket.on('message', raw => {
                messages.push(JSON.parse(raw.toString()));
                if (messages.at(-1)?.type === 'ready') {
                    resolve();
                }
            });
            socket.on('close', () => reject(new Error('closed')));
        });
        socket.once('open', () => socket.send(JSON.stringify({ type: 'hello', language: 'ru' })));
        await ready;
        assert.deepEqual(messages[0], { type: 'preparing', percent: 40 });
        assert.equal(messages.length, 2);
        assert.deepEqual(asked, ['ru', 'ru']);
        socket.terminate();
    });

    it('rejects WebSocket clients with a wrong key or another origin', async () => {
        context = await startServer('stream-key');
        const wrong = new WebSocket(`${context.base.replace('http', 'ws')}/audio`, { origin: context.base });
        await new Promise(resolve => wrong.once('open', resolve));
        wrong.send(JSON.stringify({ type: 'hello', key: 'nope' }));
        const code = await new Promise(resolve => wrong.once('close', resolve));
        assert.equal(code, 4401);

        const foreign = new WebSocket(`${context.base.replace('http', 'ws')}/audio`, { origin: 'http://evil.example' });
        await assert.rejects(
            new Promise((resolve, reject) => {
                foreign.once('open', resolve);
                foreign.once('error', reject);
            }),
        );
    });
});

/** Like a browser that accepted the self-signed certificate */
function httpsCall(url: string, body?: Buffer): Promise<{ status?: number; text: string }> {
    return new Promise((resolve, reject) => {
        const request = httpsRequest(
            url,
            { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'audio/wav' }, ca: TEST_CERT, agent: false },
            response => {
                const chunks: Buffer[] = [];
                response.on('data', chunk => chunks.push(chunk));
                response.on('end', () =>
                    resolve({ status: response.statusCode, text: Buffer.concat(chunks).toString('utf8') }),
                );
            },
        );
        request.on('error', reject);
        request.end(body);
    });
}

describe('ApiServer with HTTP and HTTPS on one port', () => {
    let context: Awaited<ReturnType<typeof startServer>>;
    let secure: string;
    beforeEach(async () => {
        context = await startServer('', undefined, { key: TEST_KEY, cert: TEST_CERT });
        secure = context.base.replace('http:', 'https:');
    });
    afterEach(async () => {
        await context.server.stop();
    });

    it('answers both and tells the page the port of HTTPS', async () => {
        const plain = await json(await fetch(`${context.base}/health`));
        assert.equal(plain.securePort, context.server.address);
        const page = await httpsCall(`${secure}/`);
        assert.equal(page.status, 200);
        assert.match(page.text, /app\.js/);
    });

    it('takes large uploads over both', async () => {
        // 15 s of 48 kHz: many packets, so nothing may get lost after the first one
        const wav = makeWav([tone(15, 48000, 200, 0.3)], 48000);
        const plain = await fetch(`${context.base}/v1/audio/transcriptions`, {
            method: 'POST',
            headers: { 'Content-Type': 'audio/wav' },
            body: wav,
        });
        assert.equal((await json(plain)).text, 'ioBroker hat 15.0 sekunden gehört');
        const tls = await httpsCall(`${secure}/v1/audio/transcriptions`, wav);
        assert.equal(JSON.parse(tls.text).text, 'ioBroker hat 15.0 sekunden gehört');
    });

    it('accepts the WebSocket over both', async () => {
        for (const base of [context.base, secure]) {
            const socket = new WebSocket(`${base.replace('http', 'ws')}/audio`, { origin: base, ca: TEST_CERT });
            const answer = new Promise<string>((resolve, reject) => {
                socket.once('message', raw => resolve(raw.toString()));
                socket.once('error', reject);
            });
            socket.once('open', () => socket.send(JSON.stringify({ type: 'hello' })));
            assert.equal(JSON.parse(await answer).type, 'ready');
            socket.terminate();
        }
    });

    it('survives garbage and stops with silent connections', async () => {
        const silent = connect(context.server.address, '127.0.0.1');
        await new Promise(resolve => silent.once('connect', resolve));
        const garbage = connect(context.server.address, '127.0.0.1');
        garbage.on('error', () => undefined);
        garbage.write(Buffer.from([0x16, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
        await new Promise(resolve => garbage.resume().once('close', resolve));
        assert.equal((await fetch(`${context.base}/health`)).status, 200);
        const closed = new Promise(resolve => silent.resume().once('close', resolve));
        silent.on('error', () => undefined);
        await context.server.stop();
        await closed;
    });
});
