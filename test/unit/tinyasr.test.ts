import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SPEECH_LANGUAGES, TINYASR_ONLY_LANGUAGES } from '../../src/lib/languages';
import { TINYASR, type ModelSpec } from '../../src/lib/modelFiles';
import { wordsToSegments, wordsToText } from '../../src/lib/tinyasr';
import { expectedLanguages } from '../../src/lib/modelLanguages';
import {
    LanguagePacks,
    ModelDownloadingError,
    packDir,
    packFile,
    packSpec,
    TINYASR_PACKS,
    tinyAsrPack,
    type TinyAsrPack,
} from '../../src/lib/tinyasrPacks';

const silentLog = { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} };

describe('TinyASR: choice of the model', () => {
    const choose = (language: unknown, system: string): string => {
        const { language: code, pack } = tinyAsrPack(language, system);
        return `${code} ${pack.id}`;
    };

    it('has a model for every language but Maltese', () => {
        const languages = new Set(TINYASR_PACKS.flatMap(pack => pack.languages));
        const expected = [...SPEECH_LANGUAGES, ...TINYASR_ONLY_LANGUAGES].filter(language => language !== 'mt');
        assert.deepEqual([...languages].sort(), expected.sort());
        assert.equal(languages.size, 32);
    });

    it('takes the language of the request', () => {
        assert.equal(choose('de', 'en'), 'de fr-de');
        assert.equal(choose('ru', 'de'), 'ru en-ru-uk');
        assert.equal(choose('pl-PL', 'de'), 'pl pl-cs-sk');
    });

    it('takes the system language without one or with an unknown one', () => {
        assert.equal(choose(undefined, 'de'), 'de fr-de');
        assert.equal(choose('', 'zh-cn'), 'zh zh');
        assert.equal(choose('mt', 'de'), 'de fr-de');
        assert.equal(choose('xx', 'nl'), 'nl nl-sv-no-da-is-af');
        assert.equal(choose(undefined, 'mt'), 'en en-ru-uk');
        assert.equal(choose(undefined, ''), 'en en-ru-uk');
    });

    it('takes English from the model of the system language, if it knows it', () => {
        assert.equal(choose('en', 'es'), 'en en-es-it-pt');
        assert.equal(choose('en', 'uk'), 'en en-ru-uk');
        assert.equal(choose('en', 'de'), 'en en-ru-uk');
    });

    it('tells the test page which languages can be expected', () => {
        const tiny = expectedLanguages('tinyasr', 'de');
        assert.equal(tiny?.default, 'de');
        assert.equal(tiny?.list.length, 32);
        assert.equal(expectedLanguages('tinyasr', 'mt')?.default, 'en');
        const canary = expectedLanguages('canary-1b-v2', 'zh-cn');
        assert.equal(canary?.default, 'en');
        assert.equal(canary?.list.length, 25);
        assert.equal(expectedLanguages('parakeet-tdt-0.6b-v3', 'de'), undefined);
    });

    it('pins the files', () => {
        assert.match(TINYASR.revision, /^[0-9a-f]{40}$/);
        for (const file of [...TINYASR.files, ...TINYASR_PACKS.flatMap(pack => packSpec(pack).files)]) {
            assert.match(file.sha256, /^[0-9a-f]{64}$/, file.name);
        }
        assert.equal(packSpec(TINYASR_PACKS[1]).files[0].path, 'models/fr-de.tzf.gz');
    });
});

describe('TinyASR: words', () => {
    const word = (text: string, start: number, join?: boolean): Parameters<typeof wordsToText>[0][number] => ({
        text,
        start,
        end: start + 0.5,
        ...(join ? { join } : {}),
    });

    it('makes sentences with times', () => {
        const words = [word('Licht', 0), word('an.', 1), word('Danke', 2)];
        assert.equal(wordsToText(words), 'Licht an. Danke');
        assert.deepEqual(wordsToSegments(words), [
            { text: 'Licht an.', start: 0, end: 1.5 },
            { text: 'Danke', start: 2, end: 2.5 },
        ]);
        assert.deepEqual(wordsToSegments([]), []);
        assert.equal(wordsToText([]), '');
    });

    it('puts no space before joined words', () => {
        const words = [word('打', 0), word('开', 1, true), word('灯。', 2, true), word('好', 3, true)];
        assert.equal(wordsToText(words), '打开灯。好');
        assert.deepEqual(
            wordsToSegments(words).map(segment => segment.text),
            ['打开灯。', '好'],
        );
    });
});

describe('TinyASR: models of other languages', () => {
    const content = Buffer.alloc(50_000, 7);
    let served = content;
    const spec = (pack: TinyAsrPack): ModelSpec => ({
        repository: 'test/tiny',
        revision: 'abc',
        files: [
            {
                name: packFile(pack),
                path: `models/${packFile(pack)}`,
                size: content.length,
                sha256: createHash('sha256').update(content).digest('hex'),
            },
        ],
    });
    const requests: string[] = [];
    let server: Server;
    let baseUrl = '';
    let modelDir = '';
    let abort: AbortController;

    const create = (autoDownload: boolean): LanguagePacks =>
        new LanguagePacks({
            modelDir,
            language: 'de',
            baseUrl,
            autoDownload,
            signal: abort.signal,
            log: silentLog,
            spec,
            retryDelayMs: () => 1,
        });

    before(async () => {
        server = createServer((request, response) => {
            requests.push(request.url || '');
            response.end(served);
        });
        await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
        baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });
    beforeEach(async () => {
        modelDir = await mkdtemp(join(tmpdir(), 'tinyasr-'));
        abort = new AbortController();
        requests.length = 0;
    });
    afterEach(async () => {
        abort.abort();
        await rm(modelDir, { recursive: true, force: true });
    });
    after(() => {
        server.close();
    });

    it('downloads a model once when its language is first asked for', async () => {
        const packs = create(true);
        const first = await Promise.allSettled([packs.require('ru')]);
        assert.equal(first[0].status, 'rejected');
        assert.match(String((first[0] as PromiseRejectedResult).reason.message), /"ru" is being downloaded/);
        const end = Date.now() + 5000;
        for (;;) {
            try {
                await packs.require('ru');
                break;
            } catch (error) {
                assert.ok(Date.now() < end, `still not there: ${(error as Error).message}`);
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
        // the same model
        await packs.require('uk');
        assert.deepEqual(requests, ['/test/tiny/resolve/abc/models/en-ru-uk.tzf.gz']);
    });

    it('reports a failed download once and tries again afterwards', async () => {
        served = Buffer.alloc(content.length, 8);
        const packs = create(true);
        const ask = async (): Promise<Error> => {
            for (;;) {
                const error = await packs.require('ru').then(
                    () => new Error('ready'),
                    (e: Error) => e,
                );
                if (!(error instanceof ModelDownloadingError)) {
                    return error;
                }
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        };
        try {
            assert.match((await ask()).message, /"ru" cannot be downloaded/);
        } finally {
            served = content;
        }
        assert.equal((await ask()).message, 'ready');
    });

    it('says where to copy the file if the download is off, and takes the copied file', async () => {
        const packs = create(false);
        await assert.rejects(packs.require('en'), (error: Error & { status?: number }) => {
            assert.match(error.message, /en-ru-uk\.tzf\.gz/);
            return error.status === 503;
        });
        const { pack } = tinyAsrPack('en', 'de');
        await mkdir(packDir(modelDir, pack), { recursive: true });
        await writeFile(join(packDir(modelDir, pack), packFile(pack)), content);
        await packs.require('en');
        assert.deepEqual(requests, []);
    });
});
