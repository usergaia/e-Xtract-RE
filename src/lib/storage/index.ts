import { StorageFullError, type Scan, type ScanStore } from '#lib/contracts/storage.ts';
import { BY_DATE, ScanDatabase } from './database.ts';

/**
 * Copies objects and lists, and keeps photos (Blobs) as they are. Screens may hand over Svelte's reactive
 * version of a scan, which the browser can't store.
 */
function toPlain<T>(value: T): T {
	if (Array.isArray(value)) return value.map(toPlain) as T;
	if (typeof value !== 'object' || value === null || value instanceof Blob) return value;
	return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toPlain(item)])) as T;
}

const isFull = (error: unknown) => error instanceof Error && error.name === 'QuotaExceededError';

/** Past scans, kept in this browser. Rejects when storage isn't allowed, for example in some private windows. */
export function createScanStore(): ScanStore {
	const database = new ScanDatabase();
	return {
		async list() {
			const oldestFirst = await database.run<Scan[]>('readonly', (scans) => scans.index(BY_DATE).getAll());
			return oldestFirst.reverse();
		},
		async get(id) {
			return (await database.run<Scan | undefined>('readonly', (scans) => scans.get(id))) ?? null;
		},
		async save(scan) {
			try {
				await database.run('readwrite', (scans) => scans.put(toPlain(scan)));
			} catch (cause) {
				throw isFull(cause) ? new StorageFullError('No room left', { cause }) : cause;
			}
		},
		async remove(id) {
			await database.run('readwrite', (scans) => scans.delete(id));
		}
	};
}
