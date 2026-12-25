import { ScanError, type ModelSpec } from '#lib/contracts/scanner.ts';

/** Progress is reported in steps of this share of the file, not for each of its thousands of chunks. */
const PROGRESS_STEP = 0.01;
const HEX = 16;

export type DownloadProgress = (loadedBytes: number) => void;

async function sha256(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
	const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
	return Array.from(digest, (byte) => byte.toString(HEX).padStart(2, '0')).join('');
}

/** Passes on the first and last report, and one per step in between. */
function inSteps(size: number, onProgress: DownloadProgress): DownloadProgress {
	let reported = -Infinity;
	return (loaded) => {
		if (loaded < size && loaded - reported < size * PROGRESS_STEP) return;
		reported = loaded;
		onProgress(loaded);
	};
}

/** Reads the whole body into one buffer of the expected size. */
async function readBody(
	body: ReadableStream<Uint8Array>,
	size: number,
	onProgress: DownloadProgress
): Promise<Uint8Array<ArrayBuffer>> {
	const bytes = new Uint8Array(size);
	const reader = body.getReader();
	let loaded = 0;
	onProgress(loaded);
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			if (loaded + value.length > size) throw new Error('The model file is larger than expected');
			bytes.set(value, loaded);
			loaded += value.length;
			onProgress(loaded);
		}
	} finally {
		// Stops the download when it went wrong; does nothing when it is complete.
		reader.cancel().catch(() => undefined);
	}
	if (loaded < size) throw new Error(`The model file is too small: ${loaded} of ${size} bytes`);
	return bytes;
}

/**
 * Downloads a model and makes sure it is the right one. Rejects with the signal's reason when aborted.
 * "no-store" because the normal HTTP cache fails when two workers fetch the same big file; model-cache.ts
 * keeps it instead.
 */
export async function downloadModel(
	model: ModelSpec,
	onProgress: DownloadProgress,
	signal: AbortSignal
): Promise<Uint8Array<ArrayBuffer>> {
	try {
		const response = await fetch(model.url, { cache: 'no-store', signal });
		if (!response.ok || !response.body) throw new Error(`The server answered ${response.status}`);
		const bytes = await readBody(response.body, model.bytes, inSteps(model.bytes, onProgress));
		if ((await sha256(bytes)) !== model.sha256) throw new Error('The model file has another checksum');
		signal.throwIfAborted();
		return bytes;
	} catch (cause) {
		signal.throwIfAborted();
		throw new ScanError('download-failed', { cause });
	}
}
