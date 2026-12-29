import { SPEECH_LANGUAGES, speechLanguage, TINYASR_ONLY_LANGUAGES } from './languages';
import { TINYASR } from './modelFiles';
import { knows, type ModelRouting } from './modelRouting';
import { TINYASR_PACKS, tinyAsrPack } from './tinyasrPacks';

/** Languages of a model that is told the language of the speech */
export interface ExpectedLanguages {
    /** The one of a request without a language; undefined if the model of such a request detects it itself */
    default?: string;
    list: string[];
}

/**
 * Which language a model expects.
 *
 * @param modelId id of the model
 * @param systemLanguage the language of the system
 * @returns undefined for a model that detects the language itself
 */
export function expectedLanguages(modelId: string, systemLanguage: string): ExpectedLanguages | undefined {
    if (modelId === TINYASR.id) {
        return {
            default: tinyAsrPack(undefined, systemLanguage).language,
            list: [...new Set(TINYASR_PACKS.flatMap(pack => pack.languages))].sort(),
        };
    }
    if (modelId === 'canary-1b-v2') {
        return { default: speechLanguage(systemLanguage, SPEECH_LANGUAGES) ?? 'en', list: [...SPEECH_LANGUAGES] };
    }
    return undefined;
}

/**
 * Which languages can be expected if some of them have another model than the main one
 *
 * @param routing the models per language
 * @param systemLanguage the language of the system
 * @returns undefined if no model is told the language
 */
export function routedLanguages(routing: ModelRouting, systemLanguage: string): ExpectedLanguages | undefined {
    const standard = expectedLanguages(routing.modelFor(undefined), systemLanguage)?.default;
    const list = [...SPEECH_LANGUAGES, ...TINYASR_ONLY_LANGUAGES].filter(language => {
        const model = routing.modelFor(language);
        // A request without a language goes to the model of the system language. If that one is told the language, the
        // languages of a model that detects them must be chosen too, otherwise they never reach it
        return knows(model, language) && (standard || expectedLanguages(model, systemLanguage));
    });
    return list.length ? { default: standard, list: list.sort() } : undefined;
}
