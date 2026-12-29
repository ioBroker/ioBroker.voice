import { join } from 'node:path';

import { RequestError } from './audio';
import type { EngineLogger } from './engine';
import { speechLanguage } from './languages';
import { checkModel, downloadModel, modelSize, TINYASR, verifyModel, type ModelSpec } from './modelFiles';

/** One model of TinyASR: it knows a few languages and is told which one is spoken */
export interface TinyAsrPack {
    /** Name of the file without extension and of the subdirectory */
    id: string;
    languages: readonly string[];
    size: number;
    sha256: string;
}

/**
 * The models of the languages of ioBroker and of the other European languages TinyASR knows (no Maltese).
 * The sizes and checksums were taken from the Hugging Face API, for the revision of TINYASR.
 */
export const TINYASR_PACKS: readonly TinyAsrPack[] = [
    {
        id: 'en-ru-uk',
        languages: ['en', 'ru', 'uk'],
        size: 33_400_935,
        sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
    },
    {
        id: 'fr-de',
        languages: ['fr', 'de'],
        size: 32_274_593,
        sha256: 'bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226',
    },
    {
        id: 'en-es-it-pt',
        languages: ['en', 'es', 'it', 'pt'],
        size: 32_201_841,
        sha256: '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20',
    },
    {
        id: 'nl-sv-no-da-is-af',
        languages: ['nl', 'sv', 'no', 'da', 'is', 'af'],
        size: 38_278_216,
        sha256: 'f3953e13b986071c11fc333ae6d9ca973fc0a67e9364fb5203e4ac7082e8d234',
    },
    {
        id: 'pl-cs-sk',
        languages: ['pl', 'cs', 'sk'],
        size: 31_813_763,
        sha256: '66ecf9a7b787e9dc77e8b1eb56357e38f309101ea8c531825b34961f8da891fd',
    },
    {
        id: 'bg-sr-hr-bs-sl-mk',
        languages: ['bg', 'sr', 'hr', 'bs', 'sl', 'mk'],
        size: 36_792_910,
        sha256: '5a0818f88129b4ca15a6e5684901329a056661d9b8b8025d69ac8bb242d9d189',
    },
    {
        id: 'hu-fi-et',
        languages: ['hu', 'fi', 'et'],
        size: 37_774_766,
        sha256: '1a9748a89206e1dd0d34111d36e9c26e6ce81118da9258287601adcaaebca353',
    },
    {
        id: 'ro-sq',
        languages: ['ro', 'sq'],
        size: 36_809_390,
        sha256: '3ded1e7a2330cf38ebabbf1521d90f91ab6f3c32fbf01be009910fc190546d91',
    },
    {
        id: 'el',
        languages: ['el'],
        size: 35_845_004,
        sha256: 'd3f8672c1908d2bcc34c92ee33b32ea89deea0c0e94559b923d5b4a7f3cc2361',
    },
    {
        id: 'lt-lv',
        languages: ['lt', 'lv'],
        size: 36_807_639,
        sha256: '908d833e27a77289c20ff114b9567e45836d33eb7b79af037df649906b7d6991',
    },
    {
        id: 'zh',
        languages: ['zh'],
        size: 37_248_428,
        sha256: '533cd1ccf30fc6f4e0308dfa81f80f0323bacc51a927c1850a24e7a8e176bb59',
    },
];

/**
 * The language and the model for a request. A request without a language, or with one TinyASR does not know, gets
 * the default language. English is in two models: the one of the default language is taken, if it knows English.
 *
 * @param language language of the request
 * @param defaultLanguage the system language
 */
export function tinyAsrPack(language: unknown, defaultLanguage: string): { language: string; pack: TinyAsrPack } {
    const find = (code: string | undefined): TinyAsrPack | undefined =>
        code ? TINYASR_PACKS.find(pack => pack.languages.includes(code)) : undefined;
    const system = speechLanguage(defaultLanguage);
    const base = find(system) ? system! : 'en';
    const basePack = find(base)!;
    const requested = speechLanguage(language);
    const pack = requested && basePack.languages.includes(requested) ? basePack : find(requested);
    return requested && pack ? { language: requested, pack } : { language: base, pack: basePack };
}

/** Name of the model file in the directory of the pack */
export function packFile(pack: TinyAsrPack): string {
    return `${pack.id}.tzf.gz`;
}

/** Every model has its own subdirectory, so each has its own manifest */
export function packDir(modelDir: string, pack: TinyAsrPack): string {
    return join(modelDir, pack.id);
}

export function packSpec(pack: TinyAsrPack): ModelSpec {
    const name = packFile(pack);
    return {
        repository: TINYASR.repository,
        revision: TINYASR.revision,
        files: [{ name, path: `models/${name}`, size: pack.size, sha256: pack.sha256 }],
    };
}

/** The model of the language is on its way: the caller may ask again */
export class ModelDownloadingError extends RequestError {
    public constructor(
        language: string,
        /** Progress of the download */
        public readonly percent: number,
    ) {
        super(`The model for the language "${language}" is being downloaded (${percent} %)`, 503, 'model_not_ready');
    }
}

export interface LanguagePacksOptions {
    modelDir: string;
    /** The system language */
    language: string;
    /** Base address of Hugging Face or of a mirror */
    baseUrl: string;
    autoDownload: boolean;
    signal: AbortSignal;
    log: EngineLogger;
    /** For tests: other files */
    spec?: (pack: TinyAsrPack) => ModelSpec;
    /** For tests: a shorter wait between the attempts of a download */
    retryDelayMs?: (attempt: number) => number;
}

/** Gets the model of another language than the one of the system when it is first asked for */
export class LanguagePacks {
    private readonly ready = new Set<string>();
    /** Percent of the running downloads */
    private readonly running = new Map<string, number>();
    /** Error of the last download, until a caller got it: so waiting for the model does not start it again and again */
    private readonly failed = new Map<string, string>();

    public constructor(private readonly options: LanguagePacksOptions) {}

    /**
     * Resolves if the model for the language can be used. Otherwise starts its download and rejects: that takes longer
     * than a caller waits for an answer.
     *
     * @param language language of the request
     */
    public async require(language: string | undefined): Promise<void> {
        const { modelDir, autoDownload, signal } = this.options;
        const { language: code, pack } = tinyAsrPack(language, this.options.language);
        if (this.ready.has(pack.id)) {
            return;
        }
        const failure = this.failed.get(pack.id);
        if (failure) {
            this.failed.delete(pack.id);
            throw new RequestError(
                `The model for the language "${code}" cannot be downloaded: ${failure}`,
                503,
                'model_not_ready',
            );
        }
        if (!this.running.has(pack.id)) {
            const dir = packDir(modelDir, pack);
            const spec = (this.options.spec ?? packSpec)(pack);
            const check = await checkModel(dir, spec);
            if (check !== 'missing') {
                if (check === 'unverified') {
                    await verifyModel(dir, signal, spec);
                }
                this.ready.add(pack.id);
                return;
            }
            if (!autoDownload) {
                throw new RequestError(
                    `The model for the language "${code}" is missing in ${dir}. Enable the download in the instance settings or copy ${packFile(pack)} there.`,
                    503,
                    'model_not_ready',
                );
            }
            // Another request may have started it during the check
            if (!this.running.has(pack.id)) {
                void this.download(pack, dir, spec);
            }
        }
        throw new ModelDownloadingError(code, this.running.get(pack.id) ?? 0);
    }

    private async download(pack: TinyAsrPack, dir: string, model: ModelSpec): Promise<void> {
        const { log, signal, baseUrl } = this.options;
        this.running.set(pack.id, 0);
        try {
            log.info(
                `Downloading the model for ${pack.languages.join(', ')} (${Math.round(modelSize(model) / 1024 / 1024)} MB) into ${dir}`,
            );
            await downloadModel(dir, {
                model,
                baseUrl,
                signal,
                log,
                retryDelayMs: this.options.retryDelayMs,
                onProgress: progress => this.running.set(pack.id, progress.percent),
            });
            this.ready.add(pack.id);
            log.info(`The model for ${pack.languages.join(', ')} was downloaded and checked`);
        } catch (error) {
            if (!signal.aborted) {
                this.failed.set(pack.id, (error as Error).message);
                log.error(`Cannot download the model for ${pack.languages.join(', ')}: ${(error as Error).message}`);
            }
        } finally {
            this.running.delete(pack.id);
        }
    }
}
