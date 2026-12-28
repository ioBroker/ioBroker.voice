/**
 * Threads for the WebAssembly build of TinyASR. The engine splits the big steps of a recognition into tasks and calls
 * the host function `parallel_for(count, task, context)`, which returns when all tasks have run. The helper threads run
 * the same module on the same (shared) memory; between the steps they sleep.
 */
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';

/** Stack of a helper thread in the memory of the module */
const STACK_BYTES = 1024 * 1024;
/** The next step usually comes within microseconds: look so often before going to sleep, which takes longer */
const SPINS = 2000;
const START_TIMEOUT_MS = 10_000;

/** Fields of the Int32Array the threads share */
const STEP = 0;
const COUNT = 1;
const TASK = 2;
const CONTEXT = 3;
const NEXT = 4;
const RUNNING = 5;
const FIELDS = 6;

/** The exports of the module that the threads need */
export interface ThreadExports {
    tinyasr_alloc(bytes: number): number;
    tinyasr_web_task(task: number, context: number, index: number): void;
    __wasm_init_tls(address: number): void;
    readonly __tls_size: { value: number };
    readonly __stack_pointer: { value: number };
}

export interface HelperData {
    wasmModule: WebAssembly.Module;
    memory: WebAssembly.Memory;
    shared: Int32Array;
    /** Upper end of the stack (it grows down) */
    stackTop: number;
    tls: number;
}

/** Runs tasks of the current step until none is left */
function runTasks(shared: Int32Array, wasm: ThreadExports): void {
    const count = shared[COUNT];
    const task = shared[TASK];
    const context = shared[CONTEXT];
    for (let index = Atomics.add(shared, NEXT, 1); index < count; index = Atomics.add(shared, NEXT, 1)) {
        wasm.tinyasr_web_task(task, context, index);
    }
}

/** Waits until the field differs from `value` and returns its new value */
function waitForChange(shared: Int32Array, field: number, value: number): number {
    for (let spin = 0; ; spin++) {
        const current = Atomics.load(shared, field);
        if (current !== value) {
            return current;
        }
        if (spin >= SPINS) {
            Atomics.wait(shared, field, value);
        }
    }
}

/** Main loop of a helper thread; it never returns, the thread ends with the process */
export function helperLoop(shared: Int32Array, wasm: ThreadExports): never {
    let step = 0;
    for (;;) {
        step = waitForChange(shared, STEP, step);
        runTasks(shared, wasm);
        if (Atomics.sub(shared, RUNNING, 1) === 1) {
            Atomics.notify(shared, RUNNING);
        }
    }
}

export class HelperThreads {
    private readonly shared = new Int32Array(new SharedArrayBuffer(FIELDS * Int32Array.BYTES_PER_ELEMENT));
    private wasm: ThreadExports | null = null;
    private helpers = 0;

    /** Threads that compute, with the calling one */
    public get threads(): number {
        return this.helpers + 1;
    }

    /** The host function of the module. All helpers take part in every step, so none is late for the next one */
    public readonly parallelFor = (count: number, task: number, context: number): void => {
        const { shared, wasm } = this;
        if (!wasm) {
            throw new Error('The threads are not started');
        }
        shared[COUNT] = count;
        shared[TASK] = task;
        shared[CONTEXT] = context;
        Atomics.store(shared, NEXT, 0);
        Atomics.store(shared, RUNNING, this.helpers);
        Atomics.add(shared, STEP, 1);
        Atomics.notify(shared, STEP);
        runTasks(shared, wasm);
        for (let left = Atomics.load(shared, RUNNING); left > 0;) {
            left = waitForChange(shared, RUNNING, left);
        }
    };

    /**
     * Starts the helper threads
     *
     * @param threads threads that compute, with the calling one
     * @param wasmModule the module of the engine
     * @param memory its shared memory
     * @param wasm the exports of the instance of the calling thread
     */
    public async start(
        threads: number,
        wasmModule: WebAssembly.Module,
        memory: WebAssembly.Memory,
        wasm: ThreadExports,
    ): Promise<void> {
        this.wasm = wasm;
        const workers: Worker[] = [];
        try {
            await Promise.all(
                Array.from({ length: threads - 1 }, () => {
                    const workerData: HelperData = {
                        wasmModule,
                        memory,
                        shared: this.shared,
                        stackTop: wasm.tinyasr_alloc(STACK_BYTES) + STACK_BYTES,
                        tls: wasm.tinyasr_alloc(wasm.__tls_size.value),
                    };
                    const worker = new Worker(join(__dirname, '..', 'tinyasrWorker.js'), { workerData });
                    workers.push(worker);
                    return new Promise<void>((resolve, reject) => {
                        const timer = setTimeout(
                            () => reject(new Error('A thread of the engine did not start')),
                            START_TIMEOUT_MS,
                        );
                        worker.once('message', () => {
                            clearTimeout(timer);
                            // Only the process of the engine decides when it ends
                            worker.unref();
                            resolve();
                        });
                        worker.once('error', error => {
                            clearTimeout(timer);
                            reject(error);
                        });
                    });
                }),
            );
        } catch (error) {
            await Promise.all(workers.map(worker => worker.terminate()));
            throw error;
        }
        this.helpers = threads - 1;
    }
}
