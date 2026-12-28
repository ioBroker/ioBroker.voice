/** The part of WebAssembly used here: the types are only in the DOM library, which does not belong to Node.js */
declare namespace WebAssembly {
    class Module {
        public constructor(bytes: Uint8Array);
    }
    class Memory {
        public constructor(descriptor: { initial: number; maximum?: number; shared?: boolean });
        public readonly buffer: ArrayBufferLike;
    }
    class Instance {
        public constructor(module: Module, imports?: Record<string, Record<string, unknown>>);
        public readonly exports: Record<string, unknown>;
    }
    class RuntimeError extends Error {}
}
