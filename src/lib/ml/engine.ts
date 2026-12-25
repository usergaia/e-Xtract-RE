import type { ScanBackend } from '#lib/contracts/scanner.ts';

/**
 * Loads ONNX Runtime with its engine files served by this site. Call it from the worker only.
 *
 * "webgpu" uses the JSPI build: same speed as the default one, but 17 MB instead of 27 MB, which also
 * keeps it under Cloudflare Pages' limit of 25 MB per file. It needs a browser with
 * `WebAssembly.Suspending`; use "wasm" everywhere else.
 */
export async function loadEngine(backend: ScanBackend) {
	if (backend === 'webgpu') {
		const [ort, mjs, wasm] = await Promise.all([
			import('onnxruntime-web/jspi'),
			import('onnxruntime-web/ort-wasm-simd-threaded.jspi.mjs?url'),
			import('onnxruntime-web/ort-wasm-simd-threaded.jspi.wasm?url')
		]);
		ort.env.wasm.wasmPaths = { mjs: mjs.default, wasm: wasm.default };
		return ort;
	}
	const [ort, mjs, wasm] = await Promise.all([
		import('onnxruntime-web/wasm'),
		import('onnxruntime-web/ort-wasm-simd-threaded.mjs?url'),
		import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url')
	]);
	ort.env.wasm.wasmPaths = { mjs: mjs.default, wasm: wasm.default };
	return ort;
}
