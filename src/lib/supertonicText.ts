/** Text for Supertonic 3: the languages it speaks, the cleaning of a text and its parts of limited length */

/** Languages of Supertonic 3 (ISO 639-1) */
export const SUPERTONIC_LANGUAGES = [
    'ar',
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
    'hi',
    'hr',
    'hu',
    'id',
    'it',
    'ja',
    'ko',
    'lt',
    'lv',
    'nl',
    'pl',
    'pt',
    'ro',
    'ru',
    'sk',
    'sl',
    'sv',
    'tr',
    'uk',
    'vi',
] as const;

/** The language tag of the model for a text in an unknown or another language */
export const NO_LANGUAGE = 'na';

/** The model was trained with short texts: longer ones are spoken in parts */
const MAX_PART = 300;
const MAX_PART_SYLLABLES = 120;

/**
 * The language tag of a request: `de-DE`, `de_DE` and `DE` become `de`
 *
 * @param value language of a request or of the system
 * @returns 'na' for anything the model does not know
 */
export function supertonicLanguage(value: unknown): string {
    const code = typeof value === 'string' ? value.trim().toLowerCase().split(/[-_]/)[0] : '';
    return (SUPERTONIC_LANGUAGES as readonly string[]).includes(code) ? code : NO_LANGUAGE;
}

const REPLACEMENTS: [RegExp, string][] = [
    // emojis and symbols that nobody reads aloud
    [/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}♥☆♡©\\]|\u{FE0F}/gu, ''],
    [/[–‑—]/g, '-'],
    [/[“”„«»]/g, '"'],
    [/[‘’‚´`]/g, "'"],
    // also "<" and ">": the language tag is written in them
    [/[_[\]|/#→←<>*]/g, ' '],
    [/ ([,.!?;:'])/g, '$1'],
    [/"{2,}/g, '"'],
    [/'{2,}/g, "'"],
    [/\s+/g, ' '],
];

/**
 * Cleans a text like the reference implementation of Supertonic: decomposed letters, no emojis, plain dashes and
 * quotes, and punctuation at the end (without it the last word is cut).
 *
 * @param text the text
 * @returns '' if nothing is left to be spoken
 */
export function normalizeText(text: string): string {
    let result = text.normalize('NFKD');
    for (const [pattern, replacement] of REPLACEMENTS) {
        result = result.replace(pattern, replacement);
    }
    result = result.trim();
    if (!/[\p{L}\p{N}]/u.test(result)) {
        return '';
    }
    return /[.!?;:,'")}…。」』】〉》›]$/.test(result) ? result : `${result}.`;
}

/** Cuts a sentence that is too long after a comma, else at a space, else anywhere */
function cutSentence(sentence: string, max: number): string[] {
    const parts: string[] = [];
    let rest = sentence;
    while (rest.length > max) {
        const head = rest.slice(0, max);
        const comma = Math.max(head.lastIndexOf(', '), head.lastIndexOf('; '), head.lastIndexOf(': '));
        const space = head.lastIndexOf(' ');
        const at = comma > max / 3 ? comma + 1 : space > 0 ? space : max;
        parts.push(rest.slice(0, at).trim());
        rest = rest.slice(at).trim();
    }
    parts.push(rest);
    return parts.filter(part => part);
}

/**
 * Splits a text at the ends of its sentences into parts that the model can speak
 *
 * @param text the text
 * @param language the language tag; Korean and Japanese need shorter parts
 */
export function splitText(text: string, language: string): string[] {
    const max = language === 'ko' || language === 'ja' ? MAX_PART_SYLLABLES : MAX_PART;
    const parts: string[] = [];
    let current = '';
    for (const sentence of text.trim().split(/(?<=[.!?…])\s+|(?<=[。！？])/)) {
        for (const piece of cutSentence(sentence, max)) {
            if (current && current.length + 1 + piece.length > max) {
                parts.push(current);
                current = piece;
            } else {
                current = current ? `${current} ${piece}` : piece;
            }
        }
    }
    if (current) {
        parts.push(current);
    }
    return parts;
}
