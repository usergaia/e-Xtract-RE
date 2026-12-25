import type { ScanBackend } from '#lib/contracts/scanner.ts';

/** More threads than this hardly help and take cores away from the page. */
const MAX_THREADS = 4;

/**
 * The graphics card, when the browser can use it: the engine needs WebAssembly.Suspending (JSPI), and the
 * models are stored in 16-bit numbers, which the card has to support. Otherwise the processor.
 */
export async function chooseBackend(): Promise<ScanBackend> {
	if (!('Suspending' in WebAssembly) || !('gpu' in navigator)) return 'wasm';
	try {
		const adapter = await navigator.gpu.requestAdapter();
		return adapter?.features.has('shader-f16') ? 'webgpu' : 'wasm';
	} catch {
		return 'wasm';
	}
}

/** Several threads need shared memory, which browsers only give to isolated pages (see static/_headers). */
export const threadCount = () =>
	globalThis.crossOriginIsolated ? Math.min(MAX_THREADS, navigator.hardwareConcurrency) : 1;
