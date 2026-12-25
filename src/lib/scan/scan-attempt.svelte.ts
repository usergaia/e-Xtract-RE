import type { Photo } from '#lib/contracts/part.ts';
import {
	ScanError,
	type Detection,
	type ModelSpec,
	type ScanErrorCode,
	type Scanner,
	type ScanProgress
} from '#lib/contracts/scanner.ts';

/** `new-version`: the site was updated while this page was open, and its old files are gone. */
export type ScanProblem = ScanErrorCode | 'new-version';

interface Tools {
	openPhoto: (file: Blob) => Promise<Photo>;
	getScanner: () => Scanner;
	/** Called when a scan has ended. After a cancel the scanner stays: another photo is likely. */
	freeScanner: () => void;
	/** True when the site was updated after this page was opened. */
	hasNewVersion: () => Promise<boolean>;
}

/** One try at scanning a photo: choosing it, waiting, failing, trying again or stopping. */
export class ScanAttempt {
	running = $state(false);
	photo = $state.raw<Photo | null>(null);
	progress = $state.raw<ScanProgress | null>(null);
	error = $state<ScanProblem | null>(null);
	#tools: Tools;
	#stop: AbortController | null = null;

	constructor(tools: Tools) {
		this.#tools = tools;
	}

	/** Resolves with null when it failed (see `error`) or was cancelled. */
	async start(file: Blob, model: ModelSpec): Promise<Detection[] | null> {
		const signal = this.#begin();
		this.photo = null;
		try {
			const photo = await this.#tools.openPhoto(file);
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
			const result = await this.#tools.getScanner().scan({ photo: photo.blob, model, onProgress, signal });
			// `running` stays true: the next screen is about to open.
			return signal.aborted ? null : result.detections;
		} catch (error) {
			return this.#fail(signal, await this.#explain(error));
		} finally {
			if (!signal.aborted) this.#tools.freeScanner();
		}
	}

	async #explain(error: unknown): Promise<ScanProblem> {
		const code = error instanceof ScanError ? error.code : 'engine-failed';
		return code === 'download-failed' && (await this.#tools.hasNewVersion()) ? 'new-version' : code;
	}

	#fail(signal: AbortSignal, code: ScanProblem) {
		if (signal.aborted) return null;
		this.running = false;
		this.error = code;
		if (code === 'unreadable-photo') this.photo = null;
		return null;
	}
}
