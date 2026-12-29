import assert from 'node:assert/strict';

import { routedLanguages } from '../../src/lib/modelLanguages';
import { CANARY, MODEL, TINYASR, type ModelId } from '../../src/lib/modelFiles';
import { ModelRouting } from '../../src/lib/modelRouting';

function create(
    rows: unknown,
    main: ModelId = CANARY.id,
    systemLanguage = 'de',
): { routing: ModelRouting; warnings: string[] } {
    const warnings: string[] = [];
    return { routing: new ModelRouting({ main, rows, systemLanguage, warn: text => warnings.push(text) }), warnings };
}

describe('ModelRouting', () => {
    it('uses the main model for everything without rows, as before', () => {
        for (const rows of [undefined, null, '', []]) {
            const { routing, warnings } = create(rows, MODEL.id);
            assert.deepEqual(routing.models, [{ id: MODEL.id, languages: [] }]);
            for (const language of ['de', 'ru', 'xx', undefined]) {
                assert.equal(routing.modelFor(language), MODEL.id);
            }
            assert.deepEqual(warnings, []);
        }
    });

    it('selects the model of the row, any other language goes to the main model', () => {
        const { routing } = create([{ language: 'de', model: TINYASR.id }]);
        assert.equal(routing.modelFor('de'), TINYASR.id);
        assert.equal(routing.modelFor('de-AT'), TINYASR.id);
        assert.equal(routing.modelFor('ru'), CANARY.id);
        assert.equal(routing.modelFor('it'), CANARY.id);
        assert.deepEqual(routing.models, [
            { id: CANARY.id, languages: [] },
            { id: TINYASR.id, languages: ['de'] },
        ]);
    });

    it('takes the language of the system for a request without one', () => {
        const rows = [{ language: 'de', model: TINYASR.id }];
        assert.equal(create(rows, CANARY.id, 'de').routing.modelFor(undefined), TINYASR.id);
        assert.equal(create(rows, CANARY.id, 'ru').routing.modelFor(undefined), CANARY.id);
        assert.equal(create(rows, CANARY.id, 'zh-cn').routing.modelFor(undefined), CANARY.id);
    });

    it('collects the languages of a model and does not load it twice', () => {
        const { routing } = create([
            { language: 'de', model: TINYASR.id },
            { language: 'en', model: TINYASR.id },
            { language: 'ru', model: CANARY.id },
        ]);
        assert.deepEqual(routing.models, [
            { id: CANARY.id, languages: ['ru'] },
            { id: TINYASR.id, languages: ['de', 'en'] },
        ]);
    });

    it('ignores rows that cannot work and says why', () => {
        const { routing, warnings } = create([
            { language: 'mt', model: TINYASR.id },
            { language: 'zh', model: CANARY.id },
            { language: 'ja', model: TINYASR.id },
            { language: 'de', model: 'whisper' },
            { language: 'de', model: 'toString' },
            null,
            { language: 'fr', model: MODEL.id },
            { language: 'fr', model: TINYASR.id },
        ]);
        assert.equal(warnings.length, 7);
        assert.match(warnings[0], /does not know this language/);
        assert.match(warnings[1], /does not know this language/);
        assert.match(warnings[6], /has a row already/);
        for (const language of ['mt', 'zh', 'de']) {
            assert.equal(routing.modelFor(language), CANARY.id);
        }
        assert.equal(routing.modelFor('fr'), MODEL.id);
    });

    it('gives another model a language that TinyASR as main model does not know', () => {
        const { routing } = create([{ language: 'mt', model: CANARY.id }], TINYASR.id);
        assert.equal(routing.modelFor('mt'), CANARY.id);
        assert.equal(routing.modelFor('uk'), TINYASR.id);
        // without a row TinyASR decides itself, as before: it takes the language of the system
        assert.equal(create([], TINYASR.id).routing.modelFor('mt'), TINYASR.id);
    });

    it('tells the test page the languages of all models', () => {
        const languages = (
            main: ModelId,
            rows: unknown[],
            system: string,
        ): ReturnType<typeof routedLanguages> => {
            const warnings: string[] = [];
            return routedLanguages(
                new ModelRouting({ main, rows, systemLanguage: system, warn: text => warnings.push(text) }),
                system,
            );
        };
        const german = [{ language: 'de', model: TINYASR.id }];
        assert.equal(languages(MODEL.id, [], 'de'), undefined);
        assert.equal(languages(CANARY.id, german, 'ru')?.default, 'ru');
        assert.equal(languages(CANARY.id, german, 'ru')?.list.length, 25);
        const norwegian = languages(CANARY.id, [{ language: 'no', model: TINYASR.id }], 'no');
        assert.equal(norwegian?.default, 'no');
        assert.equal(norwegian?.list.length, 26);
        // Parakeet detects the language, unless German is chosen
        assert.deepEqual(languages(MODEL.id, german, 'ru'), { default: undefined, list: ['de'] });
        // without a language the request is German: the others must be chosen
        assert.equal(languages(MODEL.id, german, 'de')?.default, 'de');
        assert.equal(languages(MODEL.id, german, 'de')?.list.length, 25);
    });
});
