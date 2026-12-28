import { SPEECH_LANGUAGES, speechLanguage } from './languages';
import { isModelId, TINYASR, type ModelId } from './modelFiles';
import { TINYASR_PACKS } from './tinyasrPacks';
import type { LanguageModelRow } from '../types';

export interface RoutingOptions {
    /** The model of all languages without a row */
    main: ModelId;
    /** The rows of the settings; anything that is not an array is no row */
    rows: unknown;
    /** Language of a request without one */
    systemLanguage: string;
    warn: (text: string) => void;
}

/** A model that must be loaded */
export interface UsedModel {
    id: ModelId;
    /** The languages of its rows; the main model has all others too */
    languages: string[];
}

/**
 * @param model id of a model
 * @param language ISO 639-1 code
 * @returns true if the model recognizes the language
 */
export function knows(model: ModelId, language: string): boolean {
    const languages: readonly string[] =
        model === TINYASR.id ? TINYASR_PACKS.flatMap(pack => pack.languages) : SPEECH_LANGUAGES;
    return languages.includes(language);
}

/** Decides which model recognizes a request: the row of its language, else the main model */
export class ModelRouting {
    private readonly rules = new Map<string, ModelId>();
    private readonly systemLanguage: string | undefined;
    public readonly main: ModelId;

    public constructor(options: RoutingOptions) {
        this.main = options.main;
        this.systemLanguage = speechLanguage(options.systemLanguage);
        for (const row of (Array.isArray(options.rows) ? options.rows : []) as Partial<LanguageModelRow>[]) {
            const language = speechLanguage(row?.language);
            const model = row?.model;
            const name = `Model per language "${String(row?.language ?? '')}" → "${String(model ?? '')}"`;
            if (!language || !isModelId(model)) {
                options.warn(`${name}: unknown language or model, the row is ignored`);
            } else if (this.rules.has(language)) {
                options.warn(`${name}: the language has a row already, this one is ignored`);
            } else if (!knows(model, language)) {
                options.warn(`${name}: the model does not know this language, the row is ignored`);
            } else {
                this.rules.set(language, model);
            }
        }
    }

    /** The models to load, the main model first */
    public get models(): UsedModel[] {
        const used: UsedModel[] = [{ id: this.main, languages: [] }];
        for (const [language, id] of this.rules) {
            const known = used.find(model => model.id === id);
            if (known) {
                known.languages.push(language);
            } else {
                used.push({ id, languages: [language] });
            }
        }
        return used;
    }

    /**
     * The model of a request
     *
     * @param language language of the request; without one, or with an unknown one, the system language counts
     */
    public modelFor(language: string | undefined): ModelId {
        return this.rules.get(speechLanguage(language) ?? this.systemLanguage ?? '') ?? this.main;
    }
}
