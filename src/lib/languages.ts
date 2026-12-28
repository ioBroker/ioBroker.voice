/** The 25 European languages of Parakeet TDT 0.6B v3 and Canary 1B v2 (ISO 639-1) */
export const SPEECH_LANGUAGES = [
    'bg',
    'cs',
    'da',
    'de',
    'el',
    'en',
    'es',
    'et',
    'fi',
    'fr',
    'hr',
    'hu',
    'it',
    'lt',
    'lv',
    'mt',
    'nl',
    'pl',
    'pt',
    'ro',
    'ru',
    'sk',
    'sl',
    'sv',
    'uk',
] as const;

/** Languages only TinyASR knows. It knows the ones above too, without Maltese */
export const TINYASR_ONLY_LANGUAGES = ['af', 'bs', 'is', 'mk', 'no', 'sq', 'sr', 'zh'] as const;

export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number] | (typeof TINYASR_ONLY_LANGUAGES)[number];

const ALL_LANGUAGES: readonly SpeechLanguage[] = [...SPEECH_LANGUAGES, ...TINYASR_ONLY_LANGUAGES];

/**
 * The language of a request as code of the model: `de-DE`, `de_DE` and `DE` become `de`.
 *
 * @param value language of a request or of the system
 * @param languages the languages of the model; default the ones of all models
 * @returns undefined for anything else (empty, not a string, a language the models do not know)
 */
export function speechLanguage(
    value: unknown,
    languages: readonly SpeechLanguage[] = ALL_LANGUAGES,
): SpeechLanguage | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }
    const code = value.trim().toLowerCase().split(/[-_]/)[0];
    return languages.find(language => language === code);
}
