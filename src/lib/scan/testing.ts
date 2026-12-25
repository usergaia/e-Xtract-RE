import type { Part, Photo } from '#lib/contracts/part.ts';
import type { Scan, ScanStore } from '#lib/contracts/storage.ts';
import type { Visit, VisitMemory } from './visit.ts';

/** A part for unit tests, with only what the test cares about spelled out. */
export const makePart = (fields: Partial<Part> = {}): Part => ({
	id: 'part',
	label: 'fan',
	customName: null,
	status: 'confirmed',
	score: 0.9,
	box: [0, 0, 1, 1],
	outline: null,
	drawnByHand: false,
	closeUp: null,
	plan: null,
	...fields
});

export const makePhoto = (): Photo => ({
	blob: new Blob(['photo'], { type: 'image/jpeg' }),
	width: 1600,
	height: 1200
});

/** A scan store that keeps copies, as the browser's database does. */
export function memoryStore(): ScanStore {
	const scans = new Map<string, Scan>();
	return {
		list: async () => [...scans.values()].sort((a, b) => b.createdAt - a.createdAt),
		get: async (id) => scans.get(id) ?? null,
		save: async (scan) => void scans.set(scan.id, { ...scan }),
		remove: async (id) => void scans.delete(id)
	};
}

/** What a browser tab remembers, without a browser. */
export function memoryVisit(): VisitMemory {
	let visit: Visit = { device: null, scanId: null, toCheck: 0, models: {} };
	return { read: () => visit, write: (next) => void (visit = next) };
}
