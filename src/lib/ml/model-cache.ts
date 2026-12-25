import type { ModelSpec } from '#lib/contracts/scanner.ts';
import { hasChecksum } from './checksum.ts';

/**
 * Keeps downloaded models in Cache Storage. Every function here copes with a browser that has none, or
 * no room left: the scan then works from memory and downloads again next time.
 */
const CACHE_NAME = 'e-xtract-models';

/** Not a real address on the site, only a key. The hash in it tells versions of a model apart. */
const folderOf = (model: ModelSpec) => new URL(`/downloaded-models/${model.id}/`, location.origin).href;
const keyOf = (model: ModelSpec) => folderOf(model) + model.sha256;

const openCache = async () => ('caches' in globalThis ? caches.open(CACHE_NAME) : null);

/** The stored model, or null, also when it is damaged: a new download then replaces it. */
export async function readStoredModel(model: ModelSpec): Promise<Uint8Array<ArrayBuffer> | null> {
	try {
		const stored = await (await openCache())?.match(keyOf(model));
		const bytes = stored ? new Uint8Array(await stored.arrayBuffer()) : null;
		return bytes && (await hasChecksum(bytes, model.sha256)) ? bytes : null;
	} catch {
		return null;
	}
}

/** Only looks whether it is there. Checking what is in it would mean reading all of it. */
export async function isModelStored(model: ModelSpec): Promise<boolean> {
	try {
		return Boolean(await (await openCache())?.match(keyOf(model)));
	} catch {
		return false;
	}
}

/** Stores a checked model and removes older versions of it. */
export async function storeModel(model: ModelSpec, bytes: Uint8Array<ArrayBuffer>): Promise<void> {
	try {
		const cache = await openCache();
		if (!cache) return;
		const older = (await cache.keys()).filter(
			({ url }) => url.startsWith(folderOf(model)) && url !== keyOf(model)
		);
		await Promise.all(older.map((request) => cache.delete(request)));
		await cache.put(keyOf(model), new Response(bytes));
	} catch {
		// Not being able to keep the model must not stop the scan.
	}
}
