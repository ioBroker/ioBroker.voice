/**
 * Speech synthesis with Supertonic 3 (Supertone): one model for 31 languages with ten voices, 44.1 kHz.
 * It runs with the ONNX Runtime of the speech recognition, in a process of its own (`supertonic.js`).
 */
import { fork, type ChildProcess } from 'node:child_process';
import { freemem } from 'node:os';
import { join } from 'node:path';

import { autoThreads, type EngineLogger } from './engine';
import { checkModel, downloadModel, modelSize, verifyModel, type ModelSpec } from './modelFiles';
import { MAX_TEXT_LENGTH, MAX_WAV_BYTES, type SynthesizeResult } from './piperTts';
import type { SpeechRequest, SpeechResponse } from './supertonicProtocol';
import { supertonicLanguage } from './supertonicText';
import { adapterTimers } from './timers';

/**
 * The weights of https://huggingface.co/Supertone/supertonic-3 as INT8, converted by the author of sherpa-onnx.
 * The revision is pinned, the checksums were taken from the Hugging Face API (tts.json hashed).
 */
export const SUPERTONIC: ModelSpec = {
    repository: 'csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11',
    revision: 'cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4',
    files: [
        {
            name: 'duration_predictor.int8.onnx',
            size: 3_700_147,
            sha256: 'c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db',
        },
        {
            name: 'text_encoder.int8.onnx',
            size: 36_416_150,
            sha256: 'c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff',
        },
        {
            name: 'vector_estimator.int8.onnx',
            size: 78_400_833,
            sha256: '20cd86fa5c6effedfda0e7cffe5b0569ca401c440a0c3a1d72bf39286c0db3fd',
        },
        {
            name: 'vocoder.int8.onnx',
            size: 25_991_073,
            sha256: 'e923d60f53f95eb1ce235f1dc33ec56d9c057823c96fa6f8acf98f32b0da6152',
        },
        {
            name: 'tts.json',
            size: 8_253,
            sha256: '42078d3aef1cd43ab43021f3c54f47d2d75ceb4e75f627f118890128b06a0d09',
        },
        {
            name: 'unicode_indexer.bin',
            size: 262_144,
            sha256: '8402ca48e5189a8950138580b0fff64db6f072f24ac07cd54ba8b2fbb9883b30',
        },
        {
            name: 'voice.bin',
            size: 517_168,
            sha256: '67d5209b0ee8ce6c74105ffbe12fe6a7628aea3b4ba2fcb308a4a67938a93ce8',
        },
    ],
};

/** Memory of the process with the loaded model (MB) */
const MEMORY_MB = 450;
const LOAD_TIMEOUT_MS = 2 * 60_000;
/** The process hangs if a text needs longer than this: a fixed part and a part per character */
const SPEAK_TIMEOUT_MS = 60_000;
const SPEAK_TIMEOUT_PER_CHAR_MS = 400;
const MAX_WAITING = 8;

export const DEFAULT_STEPS = 5;
export const MIN_STEPS = 2;
export const MAX_STEPS = 16;
/** Speed at `lengthScale` 1, the default of Supertone */
const BASE_SPEED = 1.05;

const PREFIX = 'supertonic:';

/** The voices in the order of voice.bin. All of them speak all languages */
export const SUPERTONIC_VOICES = [
    ...[1, 2, 3, 4, 5].map(n => ({ id: `${PREFIX}F${n}`, name: `F${n}`, gender: 'female' as const })),
    ...[1, 2, 3, 4, 5].map(n => ({ id: `${PREFIX}M${n}`, name: `M${n}`, gender: 'male' as const })),
];

/** @param voice the `voice` of a request or of the settings */
export function isSupertonicVoice(voice: unknown): voice is string {
    return typeof voice === 'string' && voice.startsWith(PREFIX);
}

export interface SupertonicRequest {
    text: string;
    /** Index of the voice */
    voice: number;
    voiceId: string;
    /** Language tag of the model */
    language: string;
    steps: number;
    speed: number;
}

function numberIn(value: unknown, fallback: number, name: string, min: number, max: number): number {
    if (value === undefined || value === null) {
        return fallback;
    }
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
        throw new Error(`${name} must be a number from ${min} to ${max}`);
    }
    return value;
}

/**
 * Checks a `synthesize` message for a voice of Supertonic
 *
 * @param value the message
 * @param defaults the values of a message without them
 * @param defaults.voice the voice
 * @param defaults.language the language
 * @param defaults.steps the steps
 */
export function parseSupertonicRequest(
    value: unknown,
    defaults: { voice: string; language: string; steps: number },
): SupertonicRequest {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
    if (typeof input.text !== 'string' || !input.text.trim()) {
        throw new Error('"text" must be a non-empty string');
    }
    const text = input.text.replace(/\s+/g, ' ').trim();
    if (text.length > MAX_TEXT_LENGTH) {
        throw new Error(`"text" is longer than ${MAX_TEXT_LENGTH} characters`);
    }
    if (input.format !== undefined && input.format !== 'wav') {
        throw new Error('Only WAV output is supported');
    }
    const voiceId = input.voice === undefined ? defaults.voice : input.voice;
    const voice = SUPERTONIC_VOICES.findIndex(candidate => candidate.id === voiceId);
    if (voice < 0) {
        throw new Error('Unknown Supertonic voice; use piperVoices to list available voices');
    }
    return {
        text,
        voice,
        voiceId: voiceId as string,
        language: supertonicLanguage(input.language || defaults.language),
        steps: Math.round(numberIn(input.steps, defaults.steps, 'steps', MIN_STEPS, MAX_STEPS)),
        speed: BASE_SPEED / numberIn(input.lengthScale, 1, 'lengthScale', 0.5, 2),
    };
}

/** 16-bit mono PCM as WAV file */
export function pcmToWav(pcm: Uint8Array, sampleRate: number): Buffer {
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + pcm.length, 4);
    header.write('WAVEfmt ', 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(sampleRate * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([header, pcm]);
}

export interface SupertonicOptions {
    modelDir: string;
    /** Base address of Hugging Face or of a mirror */
    baseUrl: string;
    /** Download the model if it is missing */
    autoDownload: boolean;
    /** 0 = automatic */
    threads: number;
    memoryCheck: boolean;
    /** End the process after so many idle milliseconds. 0 = never */
    unloadAfterMs: number;
    /** Language of a request without one: the system language */
    language: string;
    /** Steps of a request without them */
    steps: number;
    log: EngineLogger;
    /** Path of the synthesis script, for tests */
    script?: string;
    /** Another model, for tests */
    model?: ModelSpec;
}

interface Job {
    resolve: (answer: { pcm: Uint8Array; sampleRate: number; synthesisMs: number }) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
}

export class SupertonicTts {
    private readonly controller = new AbortController();
    private readonly model: ModelSpec;
    private child: ChildProcess | null = null;
    private starting: Promise<void> | null = null;
    private downloading: Promise<void> | null = null;
    private installed = false;
    /** Percent of a running download, undefined if none is running */
    private progress: number | undefined;
    private readonly jobs = new Map<number, Job>();
    private nextId = 1;
    private idleTimer: NodeJS.Timeout | undefined;
    private tail: Promise<unknown> = Promise.resolve();
    private waiting = 0;
    public readonly threads: number;

    public constructor(private readonly options: SupertonicOptions) {
        this.model = options.model || SUPERTONIC;
        this.threads = options.threads > 0 ? options.threads : autoThreads();
    }

    /** The voices in the format of `piperVoices` */
    public async listVoices(): Promise<
        {
            value: string;
            label: string;
            description: string;
            language: string;
            license: string;
            standard: boolean;
            installed: boolean;
        }[]
    > {
        const installed = this.installed || (await checkModel(this.options.modelDir, this.model)) !== 'missing';
        const size = Math.round(modelSize(this.model) / 1024 / 1024);
        return SUPERTONIC_VOICES.map(voice => ({
            value: voice.id,
            label: `Supertonic 3 — ${voice.name} (${voice.gender}, 31 languages)`,
            description: `License: OpenRAIL-M; ${installed ? 'downloaded' : `downloads on first use, ${size} MB for all voices`}`,
            // speaks the language of the request
            language: '',
            license: 'OpenRAIL-M',
            standard: false,
            installed,
        }));
    }

    /** Downloads the model, if it is missing. All voices are in it. A second call waits for the same download */
    public download(): Promise<void> {
        if (this.installed) {
            return Promise.resolve();
        }
        this.downloading ??= this.fetchModel().finally(() => {
            this.downloading = null;
            this.progress = undefined;
        });
        return this.downloading;
    }

    private async fetchModel(): Promise<void> {
        const { modelDir, log } = this.options;
        const { signal } = this.controller;
        const check = await checkModel(modelDir, this.model);
        if (check === 'missing') {
            log.info(
                `Downloading Supertonic 3 (${Math.round(modelSize(this.model) / 1024 / 1024)} MB) into ${modelDir}`,
            );
            this.progress = 0;
            await downloadModel(modelDir, {
                model: this.model,
                baseUrl: this.options.baseUrl,
                signal,
                log,
                onProgress: progress => (this.progress = progress.percent),
            });
            log.info('Supertonic 3 was downloaded and checked');
        } else if (check === 'unverified') {
            await verifyModel(modelDir, signal, this.model);
        }
        this.installed = true;
    }

    /** Loads the model before the first request, so that it is fast */
    public async prepare(): Promise<void> {
        if (!this.options.autoDownload && (await checkModel(this.options.modelDir, this.model)) === 'missing') {
            throw new Error(
                `The files of Supertonic 3 are missing in ${this.options.modelDir}. Enable the download in the instance settings, click "Download selected voice" or copy the files there.`,
            );
        }
        await this.download();
        await this.start();
    }

    /**
     * Speaks a text. One text after the other: two at once would only slow down each other
     *
     * @param message the `synthesize` message
     * @param defaultVoice voice of a message without one
     */
    public async synthesize(message: unknown, defaultVoice: string): Promise<SynthesizeResult> {
        const request = parseSupertonicRequest(message, {
            voice: defaultVoice,
            language: this.options.language,
            steps: this.options.steps,
        });
        if (this.progress !== undefined) {
            // minutes: longer than anybody waits for an answer
            throw new Error(`Supertonic 3 is being downloaded (${this.progress} %)`);
        }
        if (this.waiting >= MAX_WAITING) {
            throw new Error('Supertonic synthesis queue is full');
        }
        this.waiting++;
        const job = this.tail.then(() => this.speak(request));
        this.tail = job.catch(() => undefined);
        try {
            return await job;
        } finally {
            this.waiting--;
        }
    }

    private async speak(request: SupertonicRequest): Promise<SynthesizeResult> {
        this.controller.signal.throwIfAborted();
        adapterTimers.clearTimeout(this.idleTimer);
        await this.prepare();
        const id = this.nextId++;
        const timeoutMs = SPEAK_TIMEOUT_MS + request.text.length * SPEAK_TIMEOUT_PER_CHAR_MS;
        const { pcm, sampleRate, synthesisMs } = await new Promise<{
            pcm: Uint8Array;
            sampleRate: number;
            synthesisMs: number;
        }>((resolve, reject) => {
            const timer = adapterTimers.setTimeout(() => {
                this.jobs.delete(id);
                this.kill();
                reject(new Error(`The synthesis took longer than ${Math.round(timeoutMs / 1000)} s`));
            }, timeoutMs);
            this.jobs.set(id, { resolve, reject, timer });
            const { text, language, voice, steps, speed } = request;
            this.send({ type: 'speak', id, text, language, voice, steps, speed });
        }).finally(() => this.touch());
        if (!pcm.length) {
            throw new Error('The text has nothing to speak');
        }
        if (pcm.length + 44 > MAX_WAV_BYTES) {
            throw new Error('The WAV output is too large');
        }
        const durationMs = Math.round((pcm.length / 2 / sampleRate) * 1000);
        this.options.log.debug(`Supertonic: ${durationMs} ms of speech in ${Math.round(synthesisMs)} ms`);
        return {
            audio: pcmToWav(pcm, sampleRate).toString('base64'),
            mimeType: 'audio/wav',
            format: 'wav',
            filename: 'speech.wav',
            sampleRate,
            channels: 1,
            durationMs,
            voice: request.voiceId,
        };
    }

    private start(): Promise<void> {
        if (this.starting) {
            return this.starting;
        }
        if (this.child) {
            return Promise.resolve();
        }
        this.starting = this.spawn().finally(() => (this.starting = null));
        return this.starting;
    }

    private spawn(): Promise<void> {
        const { log, modelDir } = this.options;
        this.controller.signal.throwIfAborted();
        const free = Math.round(freemem() / 1024 / 1024);
        if (this.options.memoryCheck && free < MEMORY_MB) {
            return Promise.reject(
                new Error(
                    `Only ${free} MB of memory are free, Supertonic 3 needs about ${MEMORY_MB} MB. Free memory or disable the memory check in the instance settings.`,
                ),
            );
        }
        log.debug(`Loading Supertonic 3 with ${this.threads} CPU thread(s) from ${modelDir}`);
        const child = fork(this.options.script || join(__dirname, '..', 'supertonic.js'), [], {
            serialization: 'advanced',
            stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
            // Debug flags of the adapter (e.g. --inspect) must not go to the child
            execArgv: [],
        });
        this.child = child;
        const forward = (data: Buffer): void => {
            for (const line of data.toString().split(/\r?\n/)) {
                if (line.trim()) {
                    log.debug(`Supertonic: ${line.trim()}`);
                }
            }
        };
        child.stdout?.on('data', forward);
        child.stderr?.on('data', forward);

        return new Promise<void>((resolve, reject) => {
            const timer = adapterTimers.setTimeout(() => {
                this.kill();
                reject(new Error('Supertonic 3 did not load in time'));
            }, LOAD_TIMEOUT_MS);
            const end = (error: Error): void => {
                adapterTimers.clearTimeout(timer);
                if (this.child === child) {
                    this.child = null;
                    for (const [id, job] of this.jobs) {
                        adapterTimers.clearTimeout(job.timer);
                        this.jobs.delete(id);
                        job.reject(error);
                    }
                }
                reject(error);
            };
            child.on('message', (message: SpeechResponse) => {
                if (message.type === 'ready') {
                    adapterTimers.clearTimeout(timer);
                    log.info(`Supertonic 3 loaded in ${(message.loadMs / 1000).toFixed(1)} s`);
                    this.touch();
                    resolve();
                } else if (message.type === 'fatal') {
                    end(new Error(`Cannot load Supertonic 3: ${message.message}`));
                } else {
                    const job = this.jobs.get(message.id);
                    if (!job) {
                        return;
                    }
                    this.jobs.delete(message.id);
                    adapterTimers.clearTimeout(job.timer);
                    if (message.type === 'error') {
                        job.reject(new Error(message.message));
                    } else {
                        job.resolve(message);
                    }
                }
            });
            child.on('error', end);
            child.on('exit', (code, signal) =>
                end(new Error(`The synthesis process ended (${signal ? `signal ${signal}` : `exit code ${code}`})`)),
            );
            this.send({ type: 'load', modelDir, threads: this.threads });
        });
    }

    private send(message: SpeechRequest): void {
        // A closed channel is reported by "exit", which rejects the waiting jobs
        this.child?.send(message, () => undefined);
    }

    /** Restarts the timer that unloads the model when it is idle */
    private touch(): void {
        adapterTimers.clearTimeout(this.idleTimer);
        this.idleTimer = undefined;
        if (this.options.unloadAfterMs > 0 && !this.controller.signal.aborted) {
            this.idleTimer = adapterTimers.setTimeout(() => {
                if (!this.jobs.size) {
                    this.options.log.debug('Unloading Supertonic 3 after the idle time');
                    this.kill();
                }
            }, this.options.unloadAfterMs);
        }
    }

    private kill(): void {
        const child = this.child;
        this.child = null;
        if (child && child.exitCode === null && child.signalCode === null) {
            child.kill('SIGKILL');
        }
    }

    /** Stops a download and ends the process */
    public close(): void {
        this.controller.abort(new Error('The adapter stops'));
        adapterTimers.clearTimeout(this.idleTimer);
        const error = new Error('The adapter stops');
        for (const [id, job] of this.jobs) {
            adapterTimers.clearTimeout(job.timer);
            this.jobs.delete(id);
            job.reject(error);
        }
        this.kill();
    }
}
