import assert from 'node:assert/strict';
import { mkdir, mkdtemp, open, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { CANARY, TINYASR } from '../../src/lib/modelFiles';
import {
    additionalPackLanguages,
    modelParts,
    SpeechModel,
    startLanguage,
    type SpeechModelOptions,
} from '../../src/lib/speechModel';
import { ModelDownloadingError } from '../../src/lib/tinyasrPacks';

const silentLog = { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} };

/** Files of the right size with a manifest: they count as checked */
async function install(modelDir: string, language: string): Promise<void> {
    for (const { dir, model } of modelParts(TINYASR.id, modelDir, language)) {
        await mkdir(dir, { recursive: true });
        for (const file of model.files) {
            const handle = await open(join(dir, file.name), 'w');
            await handle.truncate(file.size);
            await handle.close();
        }
        const sizes = Object.fromEntries(model.files.map(file => [file.name, file.size]));
        const { repository, revision } = model;
        await writeFile(join(dir, 'model.json'), JSON.stringify({ repository, revision, sizes }));
    }
}

describe('SpeechModel', () => {
    it('TinyASR starts with the system language only if it has to recognize it', () => {
        const start = (language: string, rowLanguages: string[], main: boolean): string =>
            startLanguage({ language, rowLanguages, main });
        assert.equal(start('ru', [], true), 'ru');
        assert.equal(start('ru', ['de'], true), 'ru');
        assert.equal(start('ru', ['de', 'pl'], false), 'de');
        assert.equal(start('zh-cn', ['de', 'zh'], false), 'zh-cn');
    });

    it('needs the engine and the model of the start language', () => {
        const [engine, pack, ...others] = modelParts(TINYASR.id, 'models', 'de');
        assert.deepEqual(engine, { dir: 'models', model: TINYASR });
        assert.equal(pack.model.files[0].name, 'fr-de.tzf.gz');
        assert.deepEqual(others, []);
        assert.deepEqual(modelParts(CANARY.id, 'models', 'de'), [{ dir: 'models', model: CANARY }]);
    });

    it('fetches one model per other language group of the rows', () => {
        assert.deepEqual(additionalPackLanguages('de', ['de', 'fr']), []);
        assert.deepEqual(additionalPackLanguages('ru', ['de', 'fr', 'uk', 'pl']), ['de', 'pl']);
    });

    describe('with German installed and Russian in the table', () => {
        let modelDir: string;
        let abort: AbortController;
        let warnings: string[];
        const create = (options: Partial<SpeechModelOptions>): SpeechModel =>
            new SpeechModel({
                id: TINYASR.id,
                modelDir,
                language: 'de',
                rowLanguages: ['de', 'ru'],
                main: false,
                autoDownload: true,
                baseUrl: '',
                signal: abort.signal,
                threads: 1,
                memoryCheck: false,
                unloadAfterMs: 0,
                log: { ...silentLog, warn: text => warnings.push(text) },
                ...options,
            });

        beforeEach(async () => {
            modelDir = await mkdtemp(join(tmpdir(), 'speech-model-'));
            abort = new AbortController();
            warnings = [];
            await install(modelDir, 'de');
        });
        afterEach(async () => {
            abort.abort();
            await rm(modelDir, { recursive: true, force: true, maxRetries: 5 });
        });

        it('German works although the Russian model is missing and the download is off', async () => {
            const model = create({ autoDownload: false });
            await model.prepare();
            assert.equal(model.unavailable, undefined);
            await model.prepareLanguage('de');
            await assert.rejects(model.prepareLanguage('ru'), /"ru" is missing/);
            assert.equal(warnings.length, 1);
            assert.match(warnings[0], /"ru" is missing/);
        });

        it('German works while the Russian model is downloaded, which starts without a request', async () => {
            let requested: (url: string) => void;
            const request = new Promise<string>(resolve => (requested = resolve));
            // Never answers: the download stays at 0 %
            const server = createServer(({ url }) => requested(url ?? ''));
            await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
            try {
                const model = create({ baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}` });
                await model.prepare();
                assert.match(await request, /en-ru-uk/);
                assert.equal(model.unavailable, undefined);
                await model.prepareLanguage('de');
                await assert.rejects(model.prepareLanguage('ru'), ModelDownloadingError);
                assert.deepEqual(warnings, []);
            } finally {
                abort.abort();
                server.closeAllConnections();
                server.close();
            }
        });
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
            // the files are not downloaded a second time by a request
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
