import type { ModelSpec, ScanBackend, ScanProgress, ScanResult } from '#lib/contracts/scanner.ts';
import { chooseBackend } from './backend.ts';
import { decodeOutput } from './decode.ts';
import { createDetector, type Detector } from './detector.ts';
import { downloadModel } from './download.ts';
import { toModelInput } from './letterbox.ts';
import { readStoredModel, storeModel } from './model-cache.ts';
import { removeDuplicates } from './overlaps.ts';
import { readPhotoPixels } from './photo-pixels.ts';

interface Scan {
	photo: Blob;
	model: ModelSpec;
	/** null: choose the best one. */
	backend: ScanBackend | null;
	onProgress: (progress: ScanProgress) => void;
	signal: AbortSignal;
}

/** A whole scan, from photo to parts. Keeps the last model loaded for the next scan. Runs in the worker. */
export class ScanRunner {
	backend: ScanBackend | null = null;
	#loaded: { sha256: string; detector: Detector } | null = null;

	async scan(scan: Scan): Promise<ScanResult> {
		const { pixels, place, photoSize } = await readPhotoPixels(scan.photo);
		this.backend ??= scan.backend ?? (await chooseBackend());
		const detector = await this.#load(scan, this.backend);
		scan.signal.throwIfAborted();
		scan.onProgress({ stage: 'scanning' });
		const start = performance.now();
		const rows = await detector.run(toModelInput(pixels));
		const detections = removeDuplicates(decodeOutput(rows, place, scan.model.labels));
		return { detections, photoSize, backend: this.backend, milliseconds: performance.now() - start };
	}

	async #load({ model, onProgress, signal }: Scan, backend: ScanBackend): Promise<Detector> {
		if (this.#loaded?.sha256 === model.sha256) return this.#loaded.detector;
		const bytes = (await readStoredModel(model)) ?? (await this.#download(model, onProgress, signal));
		signal.throwIfAborted();
		onProgress({ stage: 'preparing' });
		// First out, then in: two models at once may be too much for a phone.
		await this.#release();
		const detector = await createDetector(backend, bytes);
		this.#loaded = { sha256: model.sha256, detector };
		return detector;
	}

	async #download(model: ModelSpec, onProgress: Scan['onProgress'], signal: AbortSignal) {
		const bytes = await downloadModel(
			model,
			(loadedBytes) => onProgress({ stage: 'downloading', loadedBytes, totalBytes: model.bytes }),
			signal
		);
		await storeModel(model, bytes);
		return bytes;
	}

	async #release() {
		const old = this.#loaded;
		this.#loaded = null;
		await old?.detector.release();
	}
}
