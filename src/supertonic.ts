/**
 * Synthesis process: loads Supertonic 3 with ONNX Runtime and speaks texts.
 * It runs as a child process of the adapter for the same reasons as the inference process of the speech recognition:
 * a crash or the memory of ONNX Runtime does not affect the adapter, and ending the process frees the memory.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { InferenceSession, Tensor } from 'onnxruntime-node';

import type { SpeechRequest, SpeechResponse } from './lib/supertonicProtocol';
import { normalizeText, splitText } from './lib/supertonicText';

/** Pause between two parts of a long text */
const PAUSE_SECONDS = 0.3;

interface Voice {
    /** Style of the text encoder and of the denoiser */
    ttl: Tensor;
    /** Style of the duration predictor */
    dp: Tensor;
}

interface Synthesizer {
    sampleRate: number;
    speak(text: string, language: string, voice: number, steps: number, speed: number): Promise<Float32Array>;
}

let synthesizer: Synthesizer | null = null;

function send(message: SpeechResponse): void {
    process.send?.(message);
}

async function load(modelDir: string, threads: number): Promise<Synthesizer> {
    const ort = await import('onnxruntime-node');
    const settings = JSON.parse(await readFile(join(modelDir, 'tts.json'), 'utf8')) as {
        ae: { sample_rate: number; base_chunk_size: number };
        ttl: { chunk_compress_factor: number; latent_dim: number };
    };
    const sampleRate = settings.ae.sample_rate;
    /** Samples of one step of the latent audio */
    const chunk = settings.ae.base_chunk_size * settings.ttl.chunk_compress_factor;
    const channels = settings.ttl.latent_dim * settings.ttl.chunk_compress_factor;

    // Token of every UTF-16 code unit as int32, -1 if the model does not know the character
    const table = await readFile(join(modelDir, 'unicode_indexer.bin'));
    const tokenOf = (code: number): number => (code * 4 + 4 <= table.length ? table.readInt32LE(code * 4) : -1);

    // voice.bin: six int64 (shape of all "ttl" styles, shape of all "dp" styles), then their float32 values
    const styles = await readFile(join(modelDir, 'voice.bin'));
    const shape = Array.from({ length: 6 }, (_, i) => Number(styles.readBigInt64LE(i * 8)));
    const [count, ttlRows, ttlColumns, dpCount, dpRows, dpColumns] = shape;
    const ttlSize = ttlRows * ttlColumns;
    const dpSize = dpRows * dpColumns;
    if (count !== dpCount || styles.length !== 48 + 4 * count * (ttlSize + dpSize)) {
        throw new Error(`Invalid voice.bin: ${shape.join(', ')}`);
    }
    const floats = (offset: number, length: number): Float32Array =>
        Float32Array.from({ length }, (_, i) => styles.readFloatLE(48 + 4 * (offset + i)));
    const voices: Voice[] = Array.from({ length: count }, (_, i) => ({
        ttl: new ort.Tensor('float32', floats(i * ttlSize, ttlSize), [1, ttlRows, ttlColumns]),
        dp: new ort.Tensor('float32', floats(count * ttlSize + i * dpSize, dpSize), [1, dpRows, dpColumns]),
    }));

    const options: InferenceSession.SessionOptions = {
        executionProviders: ['cpu'],
        intraOpNumThreads: threads,
        interOpNumThreads: 1,
        executionMode: 'sequential',
        graphOptimizationLevel: 'all',
    };
    const open = (name: string): Promise<InferenceSession> =>
        ort.InferenceSession.create(join(modelDir, `${name}.int8.onnx`), options);
    const durationPredictor = await open('duration_predictor');
    const textEncoder = await open('text_encoder');
    const vectorEstimator = await open('vector_estimator');
    const vocoder = await open('vocoder');

    const ones = (length: number): Tensor =>
        new ort.Tensor('float32', new Float32Array(length).fill(1), [1, 1, length]);
    const scalar = (value: number): Tensor => new ort.Tensor('float32', Float32Array.of(value), [1]);

    /** Speaks one part of the text */
    const speakPart = async (
        text: string,
        language: string,
        voice: Voice,
        steps: number,
        speed: number,
    ): Promise<Float32Array> => {
        const tokens: bigint[] = [];
        for (const char of `<${language}>${text}</${language}>`) {
            const token = tokenOf(char.codePointAt(0)!);
            if (token >= 0) {
                tokens.push(BigInt(token));
            }
        }
        const textIds = new ort.Tensor('int64', BigInt64Array.from(tokens), [1, tokens.length]);
        const textMask = ones(tokens.length);

        const { duration } = await durationPredictor.run({
            text_ids: textIds,
            style_dp: voice.dp,
            text_mask: textMask,
        });
        const samples = Math.floor((Number(duration.data[0]) / speed) * sampleRate);
        const length = Math.max(1, Math.ceil(samples / chunk));

        const { text_emb: textEmbedding } = await textEncoder.run({
            text_ids: textIds,
            style_ttl: voice.ttl,
            text_mask: textMask,
        });

        // Starts with noise, every step removes a part of it
        const noise = new Float32Array(channels * length);
        for (let i = 0; i < noise.length; i++) {
            noise[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
        }
        let latent: Tensor = new ort.Tensor('float32', noise, [1, channels, length]);
        const latentMask = ones(length);
        for (let step = 0; step < steps; step++) {
            const result = await vectorEstimator.run({
                noisy_latent: latent,
                text_emb: textEmbedding,
                style_ttl: voice.ttl,
                text_mask: textMask,
                latent_mask: latentMask,
                total_step: scalar(steps),
                current_step: scalar(step),
            });
            latent.dispose();
            latent = result.denoised_latent;
        }
        textEmbedding.dispose();
        const { wav_tts: wav } = await vocoder.run({ latent });
        latent.dispose();
        // The last step of the latent audio is only partly used
        const audio = (wav.data as Float32Array).slice(0, samples);
        wav.dispose();
        return audio;
    };

    return {
        sampleRate,
        async speak(text, language, voice, steps, speed): Promise<Float32Array> {
            const style = voices[voice];
            if (!style) {
                throw new Error(`The model has no voice ${voice}`);
            }
            const parts: Float32Array[] = [];
            for (const part of splitText(text, language)) {
                const normalized = normalizeText(part);
                if (normalized) {
                    if (parts.length) {
                        parts.push(new Float32Array(Math.floor(PAUSE_SECONDS * sampleRate)));
                    }
                    parts.push(await speakPart(normalized, language, style, steps, speed));
                }
            }
            const audio = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0));
            let offset = 0;
            for (const part of parts) {
                audio.set(part, offset);
                offset += part.length;
            }
            return audio;
        },
    };
}

function toPcm16(audio: Float32Array): Uint8Array {
    const pcm = Buffer.alloc(audio.length * 2);
    for (let i = 0; i < audio.length; i++) {
        pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, audio[i])) * 32767), i * 2);
    }
    return pcm;
}

async function onMessage(message: SpeechRequest): Promise<void> {
    if (message.type === 'load') {
        try {
            const start = performance.now();
            synthesizer = await load(message.modelDir, message.threads);
            send({ type: 'ready', loadMs: performance.now() - start });
        } catch (error) {
            send({ type: 'fatal', message: error instanceof Error ? error.message : String(error) });
            process.exit(1);
        }
    } else if (message.type === 'speak') {
        const { id, text, language, voice, steps, speed } = message;
        try {
            if (!synthesizer) {
                throw new Error('Model not loaded');
            }
            const start = performance.now();
            const audio = await synthesizer.speak(text, language, voice, steps, speed);
            send({
                type: 'audio',
                id,
                pcm: toPcm16(audio),
                sampleRate: synthesizer.sampleRate,
                synthesisMs: performance.now() - start,
            });
        } catch (error) {
            send({ type: 'error', id, message: error instanceof Error ? error.message : String(error) });
        }
    } else if (message.type === 'close') {
        process.exit(0);
    }
}

process.on('message', (message: SpeechRequest) => void onMessage(message));
// The adapter is gone: do not stay as orphan
process.on('disconnect', () => process.exit(0));
