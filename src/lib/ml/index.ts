/* eslint-disable @typescript-eslint/no-magic-numbers -- stand-in, will be replaced */
import type { Detection, Scanner } from '#lib/contracts/scanner.ts';

/**
 * STAND-IN, replaced by Builder 1: always "finds" the parts of the sample laptop photo.
 * The real module keeps this name and signature: createScanner().
 */
const SAMPLE: Detection[] = [
	{ label: 'ssd-nvme', score: 0.9, box: [0.80283, 0.50145, 0.90282, 0.75034] },
	{ label: 'battery', score: 0.83, box: [0.17514, 0.49912, 0.82569, 0.73874] },
	{ label: 'fan', score: 0.82, box: [0.41546, 0.31048, 0.5458, 0.4264] },
	{ label: 'ssd-nvme', score: 0.73, box: [0.3974, 0.43469, 0.47268, 0.48953] }
];
const STEP_MS = 150;
const DOWNLOAD_STEPS = 10;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createScanner(): Scanner {
	const downloaded = new Set<string>();
	return {
		isDownloaded: async (model) => downloaded.has(model.id),
		async scan({ model, onProgress, signal }) {
			for (let step = 0; !downloaded.has(model.id) && step <= DOWNLOAD_STEPS; step++) {
				signal?.throwIfAborted();
				onProgress?.({
					stage: 'downloading',
					loadedBytes: (model.bytes * step) / DOWNLOAD_STEPS,
					totalBytes: model.bytes
				});
				await wait(STEP_MS);
			}
			downloaded.add(model.id);
			onProgress?.({ stage: 'scanning' });
			await wait(STEP_MS * DOWNLOAD_STEPS);
			signal?.throwIfAborted();
			const detections = SAMPLE.filter(({ label }) => model.labels.includes(label));
			return { detections, photoSize: { width: 1600, height: 1200 }, backend: 'wasm', milliseconds: STEP_MS };
		},
		dispose: () => downloaded.clear()
	};
}
