import type { Scan, ScanStore } from '#lib/contracts/storage.ts';

/**
 * STAND-IN, replaced by Builder 1: forgets everything on reload.
 * The real module keeps this name and signature: createScanStore().
 */
export function createScanStore(): ScanStore {
	const scans = new Map<string, Scan>();
	return {
		list: async () => [...scans.values()].sort((a, b) => b.createdAt - a.createdAt),
		get: async (id) => scans.get(id) ?? null,
		save: async (scan) => void scans.set(scan.id, scan),
		remove: async (id) => void scans.delete(id)
	};
}
