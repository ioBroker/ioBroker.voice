/** Helper thread of the TinyASR engine, see lib/tinyasrThreads.ts */
import { parentPort, workerData } from 'node:worker_threads';

import { helperLoop, type HelperData, type ThreadExports } from './lib/tinyasrThreads';

const { wasmModule, memory, shared, stackTop, tls } = workerData as HelperData;
const instance = new WebAssembly.Instance(wasmModule, {
    env: {
        memory,
        now: () => performance.now() / 1000,
        parallel_for: () => {
            throw new Error('A task must not start another parallel step');
        },
    },
});
const wasm = instance.exports as unknown as ThreadExports;
wasm.__stack_pointer.value = stackTop;
wasm.__wasm_init_tls(tls);
parentPort!.postMessage('ready');
helperLoop(shared, wasm);
