import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { CANARY, TINYASR } from '../../src/lib/modelFiles';
import { modelParts, SpeechModel, startLanguage } from '../../src/lib/speechModel';
import { ModelDownloadingError } from '../../src/lib/tinyasrPacks';

const silentLog = { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} };

describe('SpeechModel', () => {
    it('TinyASR starts with the system language only if it has to recognize it', () => {
        const start = (language: string, rowLanguages: string[], main: boolean): string =>
            startLanguage({ language, rowLanguages, main });
        assert.equal(start('ru', [], true), 'ru');
        assert.equal(start('ru', ['de'], true), 'ru');
        assert.equal(start('ru', ['de', 'pl'], false), 'de');
        assert.equal(start('zh-cn', ['de', 'zh'], false), 'zh-cn');
    });

    it('needs the engine and one model per language group of the rows', () => {
        const names = (language: string, rows: string[]): string[] =>
            modelParts(TINYASR.id, 'models', language, rows)
                .slice(1)
                .map(part => part.model.files[0].name);
        assert.deepEqual(names('de', ['de']), ['fr-de.tzf.gz']);
        assert.deepEqual(names('ru', ['de', 'fr', 'uk']), ['en-ru-uk.tzf.gz', 'fr-de.tzf.gz']);
        assert.deepEqual(modelParts(TINYASR.id, 'models', 'de', ['de'])[0], { dir: 'models', model: TINYASR });
        assert.deepEqual(modelParts(CANARY.id, 'models', 'de', ['de']), [{ dir: 'models', model: CANARY }]);
    });

    it('says what is missing if the download is off', async () => {
        const modelDir = await mkdtemp(join(tmpdir(), 'speech-model-'));
        const states: string[] = [];
        const model = new SpeechModel({
            id: TINYASR.id,
            modelDir,
            language: 'ru',
            rowLanguages: ['de'],
            main: false,
            autoDownload: false,
            baseUrl: '',
            signal: new AbortController().signal,
            threads: 1,
            memoryCheck: false,
            unloadAfterMs: 0,
            log: silentLog,
            onFiles: () => states.push(model.files),
        });
        try {
            assert.match(model.unavailable ?? '', /being checked/);
            // the files of the rows are not downloaded a second time by a request
            await assert.rejects(model.prepareLanguage('de'), ModelDownloadingError);
            await assert.rejects(model.prepare(), /fr-de/);
            assert.deepEqual(states, ['error']);
            assert.match(model.unavailable ?? '', /missing/);
            assert.doesNotMatch(model.error, /en-ru-uk/);
            await assert.rejects(model.prepareLanguage('de'), /missing/);
        } finally {
            await rm(modelDir, { recursive: true, force: true });
        }
    });
});
