import type { Photo } from '#lib/contracts/part.ts';
import {
	ScanError,
	type Detection,
	type ModelSpec,
	type ScanErrorCode,
	type Scanner,
	type ScanProgress
} from '#lib/contracts/scanner.ts';

/** One try at scanning a photo: choosing it, waiting, failing, trying again or stopping. */
export class ScanAttempt {
	running = $state(false);
	photo = $state.raw<Photo | null>(null);
	progress = $state.raw<ScanProgress | null>(null);
	error = $state<ScanErrorCode | null>(null);
	#openPhoto: (file: Blob) => Promise<Photo>;
	#getScanner: () => Scanner;
	#freeScanner: () => void;
	#stop: AbortController | null = null;

	constructor(
		openPhoto: (file: Blob) => Promise<Photo>,
		getScanner: () => Scanner,
		/** Called when a scan has ended. After a cancel the scanner stays: another photo is likely. */
		freeScanner: () => void
	) {
		this.#openPhoto = openPhoto;
		this.#getScanner = getScanner;
		this.#freeScanner = freeScanner;
	}

	/** Resolves with null when it failed (see `error`) or was cancelled. */
	async start(file: Blob, model: ModelSpec): Promise<Detection[] | null> {
		const signal = this.#begin();
		this.photo = null;
		try {
			const photo = await this.#openPhoto(file);
			if (signal.aborted) return null;
			this.photo = photo;
		} catch {
			return this.#fail(signal, 'unreadable-photo');
		}
		return this.#scan(this.photo, model, signal);
	}

	/** Scans the same photo again. */
	async retry(model: ModelSpec): Promise<Detection[] | null> {
		return this.photo ? this.#scan(this.photo, model, this.#begin()) : null;
	}

	cancel() {
		this.#stop?.abort();
		this.#stop = null;
		this.running = false;
		this.photo = null;
	}

	#begin() {
		this.#stop?.abort();
		this.#stop = new AbortController();
		this.running = true;
		this.progress = null;
		this.error = null;
		return this.#stop.signal;
	}

	async #scan(photo: Photo, model: ModelSpec, signal: AbortSignal) {
		try {
			const onProgress = (progress: ScanProgress) => {
				if (!signal.aborted) this.progress = progress;
			};
			const result = await this.#getScanner().scan({ photo: photo.blob, model, onProgress, signal });
			// `running` stays true: the next screen is about to open.
			return signal.aborted ? null : result.detections;
		} catch (error) {
			return this.#fail(signal, error instanceof ScanError ? error.code : 'engine-failed');
		} finally {
			if (!signal.aborted) this.#freeScanner();
		}
	}

	#fail(signal: AbortSignal, code: ScanErrorCode) {
		if (signal.aborted) return null;
		this.running = false;
		this.error = code;
		if (code === 'unreadable-photo') this.photo = null;
		return null;
	}
}
