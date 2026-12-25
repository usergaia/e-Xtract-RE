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

type Change = (parts: Part[]) => Part[];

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
	/** Set this when nobody looked at the scan here for a while: another tab may have changed or deleted it. */
	mayBeOutdated = false;
	#openStore: () => ScanStore;
	#store: ScanStore | undefined;
	#memory: VisitMemory;
	#tell: (message: string) => void;
	#saveFailed = false;
	#caughtUp = Promise.resolve();
	/** Changes that wait until the stored scan has been read again. null when nothing has to wait. */
	#meanwhile: Change[] | null = null;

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

	/** Every screen calls this first. It brings the scan back after a reload, and up to date after an absence. */
	async restore() {
		if (!this.scan) return this.#reopen();
		if (this.mayBeOutdated) {
			this.mayBeOutdated = false;
			this.#meanwhile ??= [];
			this.#caughtUp = this.#caughtUp.then(() => this.#catchUp());
		}
		await this.#caughtUp;
	}

	async #reopen() {
		const { device, scanId, toCheck } = this.#memory.read();
		this.device ??= device;
		if (!scanId) return;
		const saved = await this.store.get(scanId).catch(() => null);
		if (this.scan || !saved) return;
		this.scan = saved;
		this.toCheck = toCheck;
	}

	/** Takes over what another tab did, and does the changes made in the meantime again on top of it. */
	async #catchUp() {
		this.#meanwhile ??= [];
		const id = this.scan?.id;
		// No news when reading fails, or when the scan couldn't be saved: then it exists only here.
		const canRead = id && !this.#saveFailed;
		const stored = canRead ? await this.store.get(id).catch(() => undefined) : undefined;
		const changes = this.#meanwhile;
		this.#meanwhile = null;
		if (this.scan && this.scan.id === id) {
			if (stored) {
				const parts = changes.reduce((parts, change) => change(parts), stored.parts);
				// The photo never changes. Keeping the same object saves opening it again.
				this.scan = { ...stored, photo: this.scan.photo, parts };
			} else if (stored === null && this.parts.length) this.#show(null);
			// "Past scans" doesn't show scans without parts, so nobody deleted this one: it was tidied away.
		}
		if (changes.length || stored === null) await this.#save();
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
		this.#change((parts) => parts.map((part) => (part.id === id ? change(part) : part)));
	}

	/** Adds a part drawn by hand, or replaces the one it was made from. */
	putPart(part: Part) {
		this.#change((parts) => withPart(parts, withFittingPlan(part)));
	}

	/** Returns a function that puts the part back. */
	removePart(id: string): () => void {
		const scanId = this.scan?.id;
		const index = this.parts.findIndex((part) => part.id === id);
		const removed = this.parts[index];
		if (!removed) return () => {};
		this.#change((parts) => withoutPart(parts, id));
		return () => {
			if (this.scan?.id === scanId) this.#change((parts) => withPartAt(parts, removed, index));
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

	#change(change: Change) {
		if (!this.scan) return;
		if (this.mayBeOutdated) void this.restore();
		this.scan = { ...this.scan, parts: change(this.parts) };
		if (this.#meanwhile) this.#meanwhile.push(change);
		else void this.#save();
	}

	/** A scan without parts is only kept while it is open: it isn't worth a place in "Past scans". */
	async #dropEmptyScan() {
		if (this.scan && !this.parts.length) await this.store.remove(this.scan.id).catch(() => {});
	}

	/** The scan goes on when it can't be saved. The person hears about it once. */
	async #save() {
		if (!this.scan) return;
		try {
			await this.store.save(this.scan);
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
