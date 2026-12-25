import type { DeviceId, Part, Photo } from './part.ts';

export interface Scan {
	id: string;
	device: DeviceId;
	/** Milliseconds since 1970. */
	createdAt: number;
	photo: Photo;
	parts: Part[];
}

export interface ScanStore {
	/** Newest first. */
	list(): Promise<Scan[]>;
	get(id: string): Promise<Scan | null>;
	/** Adds the scan, or replaces the one with the same id. */
	save(scan: Scan): Promise<void>;
	remove(id: string): Promise<void>;
}

/** Thrown by save() when the browser has no room left. */
export class StorageFullError extends Error {
	override readonly name = 'StorageFullError';
}
