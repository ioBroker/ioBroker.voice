import { SPEECH_LANGUAGES, speechLanguage } from './languages';
import { TINYASR } from './modelFiles';
import { TINYASR_PACKS, tinyAsrPack } from './tinyasrPacks';

/** Languages of a model that is told the language of the speech */
export interface ExpectedLanguages {
    /** The one of a request without a language */
    default: string;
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
