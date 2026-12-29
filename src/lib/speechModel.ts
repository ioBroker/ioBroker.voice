import { RequestError } from './audio';
import { Engine, type EngineLogger, type EngineOptions } from './engine';
import { speechLanguage } from './languages';
import {
    checkModel,
    downloadModel,
    modelOf,
    modelSize,
    TINYASR,
    verifyModel,
    type ModelId,
    type ModelSpec,
} from './modelFiles';
import { LanguagePacks, ModelDownloadingError, packDir, packSpec, tinyAsrPack } from './tinyasrPacks';

export type FilesState = 'checking' | 'downloading' | 'verifying' | 'available' | 'error';

/** Files that are downloaded and checked together, in one directory */
export interface ModelPart {
    dir: string;
    model: ModelSpec;
}

export interface SpeechModelOptions extends Omit<EngineOptions, 'model' | 'language'> {
    id: ModelId;
    /** Language of a request without one (the system language) */
    language: string;
    /** The languages that have this model in "Model per language". Empty for a main model without rows */
    rowLanguages: readonly string[];
    /** The model of all languages without a row */
    main: boolean;
    autoDownload: boolean;
    /** Base address of Hugging Face or of a mirror */
    baseUrl: string;
    signal: AbortSignal;
    log: EngineLogger;
    /** Called when the state of the files changes */
    onFiles?: () => void;
    onProgress?: (percent: number) => void;
}

/**
 * The language TinyASR starts with. As an additional model it gets only the languages of its rows: the model of the
 * system language would be downloaded and loaded for nothing, if that has no row.
 */
export function startLanguage(options: Pick<SpeechModelOptions, 'language' | 'rowLanguages' | 'main'>): string {
    const { language, rowLanguages, main } = options;
    const system = speechLanguage(language);
    return main || !rowLanguages.length || (system && rowLanguages.includes(system)) ? language : rowLanguages[0];
}

/**
 * What must be there before the model can be loaded. TinyASR needs its engine and the model of the start language;
 * the ones of the other rows are not in the list, so a missing one does not stop the languages that are there.
 */
export function modelParts(id: ModelId, modelDir: string, language: string): ModelPart[] {
    const parts: ModelPart[] = [{ dir: modelDir, model: modelOf(id) }];
    if (id === TINYASR.id) {
        const { pack } = tinyAsrPack(undefined, language);
        parts.push({ dir: packDir(modelDir, pack), model: packSpec(pack) });
    }
    return parts;
}

/** One language of every TinyASR model that the rows need in addition to the one of the start language */
export function additionalPackLanguages(language: string, rowLanguages: readonly string[]): string[] {
    const packs = new Set([tinyAsrPack(undefined, language).pack]);
    return rowLanguages.filter(code => {
        const { pack } = tinyAsrPack(code, language);
        return !packs.has(pack) && !!packs.add(pack);
    });
}

/** A speech recognition model: its files and the process that runs it */
export class SpeechModel {
    public readonly engine: Engine;
    public readonly id: ModelId;
    public readonly dir: string;
    public readonly rowLanguages: readonly string[];
    public files: FilesState = 'checking';
    /** Why the files cannot be used */
    public error = '';
    public progress = 0;
    private readonly parts: ModelPart[];
    private readonly packs: LanguagePacks | undefined;
    /** Languages of the rows whose models are fetched in the background */
    private readonly additional: string[];

    public constructor(private readonly options: SpeechModelOptions) {
        this.id = options.id;
        this.dir = options.modelDir;
        this.rowLanguages = options.rowLanguages;
        const tinyAsr = options.id === TINYASR.id;
        const language = tinyAsr ? startLanguage(options) : options.language;
        this.parts = modelParts(this.id, this.dir, language);
        this.engine = new Engine({ ...options, model: options.id, language });
        this.packs = tinyAsr ? new LanguagePacks({ ...options, language }) : undefined;
        this.additional = tinyAsr ? additionalPackLanguages(language, this.rowLanguages) : [];
    }

    private setFiles(state: FilesState): void {
        this.files = state;
        this.options.onFiles?.();
    }

    private setProgress(percent: number): void {
        this.progress = percent;
        this.options.onProgress?.(percent);
    }

    /** Downloads and checks the files. Throws if they cannot be used; the reason is in `error` too */
    public async prepare(): Promise<void> {
        const { signal } = this.options;
        try {
            const missing: ModelPart[] = [];
            const unverified: ModelPart[] = [];
            for (const part of this.parts) {
                const check = await checkModel(part.dir, part.model);
                if (check !== 'ok') {
                    (check === 'missing' ? missing : unverified).push(part);
                }
            }
            if (missing.length) {
                await this.download(missing);
            }
            if (unverified.length) {
                this.setFiles('verifying');
                this.options.log.info(`Checking the model files in ${this.dir}`);
                for (const { dir, model } of unverified) {
                    await verifyModel(dir, signal, model);
                }
            }
            this.setProgress(100);
            this.setFiles('available');
        } catch (error) {
            if (!signal.aborted) {
                this.error = error.message;
                this.setFiles('error');
            }
            throw error;
        }
        for (const language of this.additional) {
            void this.fetchPack(language);
        }
    }

    /** Gets the model of a row now, not with the first request. If that fails, only its languages are missing */
    private async fetchPack(language: string): Promise<void> {
        try {
            await this.packs?.require(language);
        } catch (error) {
            // A download that was started is in the log already
            if (!(error instanceof ModelDownloadingError) && !this.options.signal.aborted) {
                this.options.log.warn(error.message);
            }
        }
    }

    private async download(missing: ModelPart[]): Promise<void> {
        const { autoDownload, baseUrl, signal, log } = this.options;
        if (!autoDownload) {
            throw new Error(
                `The model files are missing in ${missing.map(part => part.dir).join(' and ')}. Enable the download in the instance settings or copy the files there.`,
            );
        }
        this.progress = 0;
        this.setFiles('downloading');
        const total = missing.reduce((sum, part) => sum + modelSize(part.model), 0);
        log.info(`Downloading the model ${this.id} (${Math.round(total / 1024 / 1024)} MB) into ${this.dir}`);
        let done = 0;
        for (const { dir, model } of missing) {
            const size = modelSize(model);
            await downloadModel(dir, {
                model,
                baseUrl,
                signal,
                log,
                onProgress: progress => this.setProgress(Math.floor((done * 100 + size * progress.percent) / total)),
            });
            done += size;
        }
        log.info(`The model ${this.id} was downloaded and checked`);
    }

    /**
     * Makes the model usable for the language of a request, or rejects while its files are downloaded
     *
     * @param language language of the request
     */
    public async prepareLanguage(language: string | undefined): Promise<void> {
        if (this.files === 'error') {
            throw new RequestError(this.error, 503, 'model_not_ready');
        }
        if (this.files !== 'available') {
            // The files are on their way already: they must not be downloaded a second time
            throw new ModelDownloadingError(language ?? this.options.language, this.progress);
        }
        await this.packs?.require(language);
    }

    /** Why the model cannot be used at the moment, undefined if it can */
    public get unavailable(): string | undefined {
        switch (this.files) {
            case 'downloading':
                return `The model is being downloaded (${this.progress} %)`;
            case 'verifying':
            case 'checking':
                return 'The model files are being checked';
            case 'error':
                return this.error;
            default:
                return undefined;
        }
    }
}
