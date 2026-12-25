import { ScanError } from '#lib/contracts/scanner.ts';

/** Browsers and ONNX Runtime have no error codes for these, only wording. */
const OUT_OF_MEMORY = /out of memory|bad_alloc|could not allocate|allocation failed/i;
const NOT_LOADED =
	/failed to fetch|load failed|networkerror|loading dynamically imported|importing a module/i;

/** Gives any error from the engine one of the codes the screens know. */
export function toScanError(error: unknown): ScanError {
	if (error instanceof ScanError) return error;
	const reason = String(error);
	if (OUT_OF_MEMORY.test(reason)) return new ScanError('out-of-memory', { cause: error });
	if (NOT_LOADED.test(reason)) return new ScanError('download-failed', { cause: error });
	return new ScanError('engine-failed', { cause: error });
}
