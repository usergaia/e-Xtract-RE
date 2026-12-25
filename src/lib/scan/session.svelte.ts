import type { DeviceId, Part, Photo } from '#lib/contracts/part.ts';
import type { Detection } from '#lib/contracts/scanner.ts';
import { StorageFullError, type Scan, type ScanStore } from '#lib/contracts/storage.ts';
import { createScanStore } from '#lib/storage/index.ts';
import { text } from '#lib/text.ts';
import { notices } from '#lib/ui/notices.svelte.ts';
import {
	leftToCheck,
	partsFrom,
	withFittingPlan,
	withoutPart,
	withPart,
	withPartAt
} from './part-changes.ts';
import { tabMemory, type VisitMemory } from './visit.ts';

const keepInMemory = async (photo: Photo): Promise<Photo> => ({
	...photo,
	blob: new Blob([await photo.blob.arrayBuffer()], { type: photo.blob.type })
});

/**
 * The scan someone is working on. Every change is saved at once, so reloading the page or going back
 * never loses anything. Scans are replaced as a whole and never changed in place.
 */
export class ScanSession {
	device = $state<DeviceId | null>(null);
	scan = $state.raw<Scan | null>(null);
	/** How many parts there were to check when this scan was opened. */
	toCheck = $state(0);
	#openStore: () => ScanStore;
	#store: ScanStore | undefined;
	#memory: VisitMemory;
	#tell: (message: string) => void;
	#saveFailed = false;

	constructor(
		openStore: () => ScanStore,
		memory: VisitMemory,
		/** Tells the person something in one short sentence. */
		tell: (message: string) => void
	) {
		this.#openStore = openStore;
		this.#memory = memory;
		this.#tell = tell;
	}

	get parts(): Part[] {
		return this.scan?.parts ?? [];
	}

	get store() {
		return (this.#store ??= this.#openStore());
	}

	part(id: string | null) {
		return this.parts.find((part) => part.id === id);
	}

	/** After a reload: picks up where this tab left off. */
	async restore() {
		if (this.scan) return;
		const { device, scanId, toCheck } = this.#memory.read();
		this.device ??= device;
		if (!scanId) return;
		const saved = await this.store.get(scanId).catch(() => null);
		if (this.scan || !saved) return;
		this.scan = saved;
		this.toCheck = toCheck;
	}

	chooseDevice(device: DeviceId) {
		this.device = device;
		this.#remember();
	}

	async begin(photo: Photo, detections: Detection[]) {
		if (!this.device) return;
		await this.#dropEmptyScan();
		const parts = partsFrom(detections);
		this.#saveFailed = false;
		this.#show({ id: crypto.randomUUID(), device: this.device, createdAt: Date.now(), photo, parts });
		await this.#save();
	}

	async open(scan: Scan) {
		if (scan.id !== this.scan?.id) await this.#dropEmptyScan();
		this.#show(scan);
	}

	changePart(id: string, change: (part: Part) => Part) {
		const part = this.part(id);
		if (part) this.#setParts(withPart(this.parts, change(part)));
	}

	/** Adds a part drawn by hand, or replaces the one it was made from. */
	putPart(part: Part) {
		this.#setParts(withPart(this.parts, withFittingPlan($state.snapshot(part) as Part)));
	}

	/** Returns a function that puts the part back. */
	removePart(id: string): () => void {
		const scanId = this.scan?.id;
		const index = this.parts.findIndex((part) => part.id === id);
		const removed = this.parts[index];
		if (!removed) return () => {};
		this.#setParts(withoutPart(this.parts, id));
		return () => {
			if (this.scan?.id === scanId) this.#setParts(withPartAt(this.parts, removed, index));
		};
	}

	/** Scans in which something was found, newest first. Deletes empty ones left behind by closed tabs. */
	async past() {
		const scans = await this.store.list();
		const openScan = this.#memory.read().scanId;
		for (const { id, parts } of scans) {
			if (!parts.length && id !== openScan) await this.store.remove(id).catch(() => {});
		}
		return scans.filter(({ parts }) => parts.length > 0);
	}

	/** Deletes a scan and returns a function that brings it back. */
	async forget(scan: Scan): Promise<() => Promise<void>> {
		// A photo read from the store can become unreadable once it is deleted there.
		const photo = await keepInMemory(scan.photo);
		const keepPart = async (part: Part) =>
			part.closeUp ? { ...part, closeUp: await keepInMemory(part.closeUp) } : part;
		const copy = { ...scan, photo, parts: await Promise.all(scan.parts.map(keepPart)) };
		await this.store.remove(scan.id);
		if (this.scan?.id === scan.id) this.#show(null);
		return () => this.store.save(copy);
	}

	modelOf = (device: DeviceId) => this.#memory.read().models[device] ?? '';

	rememberModel(device: DeviceId, model: string) {
		const visit = this.#memory.read();
		this.#memory.write({ ...visit, models: { ...visit.models, [device]: model } });
	}

	#show(scan: Scan | null) {
		this.scan = scan;
		this.device = scan?.device ?? this.device;
		this.toCheck = leftToCheck(this.parts).length;
		this.#remember();
	}

	#remember() {
		const { models } = this.#memory.read();
		const scanId = this.scan?.id ?? null;
		this.#memory.write({ device: this.device, scanId, toCheck: this.toCheck, models });
	}

	#setParts(parts: Part[]) {
		if (!this.scan) return;
		this.scan = { ...this.scan, parts };
		void this.#save();
	}

	/** A scan without parts is only kept while it is open: it isn't worth a place in "Past scans". */
	async #dropEmptyScan() {
		if (this.scan && !this.parts.length) await this.store.remove(this.scan.id).catch(() => {});
	}

	/** The scan goes on when it can't be saved. The person hears about it once. */
	async #save() {
		try {
			await this.store.save($state.snapshot(this.scan) as Scan);
			this.#saveFailed = false;
		} catch (error) {
			if (!this.#saveFailed)
				this.#tell(error instanceof StorageFullError ? text.scans.full : text.scans.unavailable);
			this.#saveFailed = true;
		}
	}
}

export const session = new ScanSession(createScanStore, tabMemory, (message) =>
	notices.show(message, { stays: true })
);
