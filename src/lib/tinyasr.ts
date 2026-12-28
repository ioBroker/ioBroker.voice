/**
 * TinyASR (Telegram): small models, each for a few languages, that are told the language of the speech.
 * The engine is the WebAssembly build of its authors. It is GPL-3.0 as the models, so it is not part of this adapter:
 * it is downloaded with the models and runs in the inference process.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gunzip } from 'node:zlib';

import { TINYASR_VAD, TINYASR_WASM } from './modelFiles';
import type { Segment } from './scheduler';
import { packDir, packFile, tinyAsrPack, type TinyAsrPack } from './tinyasrPacks';
import { HelperThreads, type ThreadExports } from './tinyasrThreads';

const unzip = promisify(gunzip);

/** The API of include/tinyasr.h this code was written for */
const API_VERSION = 10;
/** Limits of the shared memory the module was built with, in pages of 64 KB */
const MEMORY_PAGES = { initial: 1024, maximum: 16384 };
const ERROR_BYTES = 512;
/** The audio is passed in pieces of 5 s, so the engine keeps only a short window in memory */
const CHUNK_SAMPLES = 5 * 16000;
/** Width of the beam search: 0 is the default of the engine (4) */
const BEAM = 0;
/** Models in memory at the same time (about 50 to 90 MB each); the one that was not used for longest is freed */
const MAX_LOADED = 3;

/** The part of include/tinyasr.h that is used here. Pointers are numbers */
interface TinyAsrExports extends ThreadExports {
    tinyasr_version(): number;
    tinyasr_dealloc(address: number, bytes: number): void;
    tinyasr_load(
        model: number,
        modelBytes: number,
        vad: number,
        vadBytes: number,
        err: number,
        errBytes: number,
    ): number;
    tinyasr_free(models: number): void;
    tinyasr_web_parallel_for(): number;
    tinyasr_set_parallel_for(models: number, parallelFor: number, user: number, threads: number): void;
    tinyasr_file_new(models: number, language: number, beam: number, err: number, errBytes: number): number;
    tinyasr_file_push(file: number, pcm: number, samples: number): void;
    tinyasr_file_finish(file: number): void;
    tinyasr_file_next(file: number): number;
    tinyasr_file_free(file: number): void;
}

/** A word of the engine. `join`: no space before it (e.g. Chinese) */
export interface TinyAsrWord {
    text: string;
    start: number;
    end: number;
    join?: boolean;
}

const SENTENCE_END = /[.!?…。？！]$/u;

/** Joins the words into sentences with their times */
export function wordsToSegments(words: readonly TinyAsrWord[]): Segment[] {
    const segments: Segment[] = [];
    let open: Segment | undefined;
    for (const word of words) {
        if (open) {
            open.text += (word.join ? '' : ' ') + word.text;
            open.end = word.end;
        } else {
            open = { text: word.text, start: word.start, end: word.end };
            segments.push(open);
        }
        if (SENTENCE_END.test(word.text)) {
            open = undefined;
        }
    }
    return segments;
}

/** The text of all words */
export function wordsToText(words: readonly TinyAsrWord[]): string {
    return words
        .map((word, index) => (index && !word.join ? ' ' : '') + word.text)
        .join('')
        .trim();
}

export interface TinyAsrResult {
    text: string;
    chunks?: { text: string; timestamp: [number, number] }[];
}

class TinyAsr {
    /** Loaded models, the one that was used last at the end */
    private readonly loaded = new Map<string, number>();

    public constructor(
        private readonly wasm: TinyAsrExports,
        private readonly memory: WebAssembly.Memory,
        private readonly threads: number,
        private readonly vad: Uint8Array,
        private readonly modelDir: string,
        private readonly defaultLanguage: string,
    ) {}

    /** The memory can grow with every call, so the view is always made anew */
    private bytes(): Uint8Array {
        return new Uint8Array(this.memory.buffer);
    }

    private readString(address: number): string {
        const bytes = this.bytes();
        // slice() copies: TextDecoder does not take shared memory
        return new TextDecoder().decode(bytes.slice(address, bytes.indexOf(0, address)));
    }

    /** Copies data into the memory of the module for the time of a call */
    private withData<T>(data: Uint8Array, call: (address: number, bytes: number) => T): T {
        const address = this.wasm.tinyasr_alloc(data.length);
        if (!address) {
            throw new Error('Not enough memory for the speech recognition');
        }
        this.bytes().set(data, address);
        try {
            return call(address, data.length);
        } finally {
            this.wasm.tinyasr_dealloc(address, data.length);
        }
    }

    /** Calls a function that returns an object, or 0 and the reason in its error buffer */
    private create(call: (err: number, errBytes: number) => number): number {
        return this.withData(new Uint8Array(ERROR_BYTES), (err, errBytes) => {
            const object = call(err, errBytes);
            if (!object) {
                throw new Error(`TinyASR: ${this.readString(err) || 'unknown error'}`);
            }
            return object;
        });
    }

    /** Loads the model of a language, if it is not in memory yet */
    public async load(pack: TinyAsrPack): Promise<number> {
        const { wasm, loaded } = this;
        let models = loaded.get(pack.id);
        if (models) {
            loaded.delete(pack.id);
        } else {
            const file = await unzip(await readFile(join(packDir(this.modelDir, pack), packFile(pack))));
            for (const [id, oldest] of loaded) {
                if (loaded.size < MAX_LOADED) {
                    break;
                }
                wasm.tinyasr_free(oldest);
                loaded.delete(id);
            }
            models = this.withData(file, (model, modelBytes) =>
                this.withData(this.vad, (vad, vadBytes) =>
                    this.create((err, errBytes) => wasm.tinyasr_load(model, modelBytes, vad, vadBytes, err, errBytes)),
                ),
            );
            if (this.threads > 1) {
                wasm.tinyasr_set_parallel_for(models, wasm.tinyasr_web_parallel_for(), 0, this.threads);
            }
        }
        loaded.set(pack.id, models);
        return models;
    }

    public async transcribe(pcm: Float32Array, segments: boolean, language?: string): Promise<TinyAsrResult> {
        const { wasm } = this;
        const target = tinyAsrPack(language, this.defaultLanguage);
        const models = await this.load(target.pack);
        const file = this.withData(Buffer.from(`${target.language}\0`), code =>
            this.create((err, errBytes) => wasm.tinyasr_file_new(models, code, BEAM, err, errBytes)),
        );
        const words: TinyAsrWord[] = [];
        const collect = (): void => {
            for (let json = wasm.tinyasr_file_next(file); json; json = wasm.tinyasr_file_next(file)) {
                words.push(...(JSON.parse(this.readString(json)) as TinyAsrWord[]));
            }
        };
        try {
            for (let from = 0; from < pcm.length; from += CHUNK_SAMPLES) {
                const chunk = pcm.subarray(from, from + CHUNK_SAMPLES);
                this.withData(new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength), address =>
                    wasm.tinyasr_file_push(file, address, chunk.length),
                );
                collect();
            }
            wasm.tinyasr_file_finish(file);
            collect();
        } finally {
            wasm.tinyasr_file_free(file);
        }
        return {
            text: wordsToText(words),
            chunks: segments
                ? wordsToSegments(words).map(({ text, start, end }) => ({ text, timestamp: [start, end] }))
                : undefined,
        };
    }
}

/**
 * Starts the engine and loads the model of the default language
 *
 * @param modelDir directory with the engine and a subdirectory for every model
 * @param threads CPU threads
 * @param defaultLanguage language of a request without one (the system language)
 */
export async function loadTinyAsr(modelDir: string, threads: number, defaultLanguage: string): Promise<TinyAsr> {
    const module = new WebAssembly.Module(await readFile(join(modelDir, TINYASR_WASM)));
    const vad = await unzip(await readFile(join(modelDir, TINYASR_VAD)));
    const memory = new WebAssembly.Memory({ ...MEMORY_PAGES, shared: true });
    const helpers = new HelperThreads();
    const instance = new WebAssembly.Instance(module, {
        env: { memory, now: () => performance.now() / 1000, parallel_for: helpers.parallelFor },
    });
    const wasm = instance.exports as unknown as TinyAsrExports;
    if (wasm.tinyasr_version() !== API_VERSION) {
        throw new Error(`Unexpected version ${wasm.tinyasr_version()} of TinyASR`);
    }
    if (threads > 1) {
        await helpers.start(threads, module, memory, wasm);
    }
    const engine = new TinyAsr(wasm, memory, helpers.threads, vad, modelDir, defaultLanguage);
    await engine.load(tinyAsrPack(undefined, defaultLanguage).pack);
    return engine;
}
