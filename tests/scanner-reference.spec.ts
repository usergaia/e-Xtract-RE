import { expect, test, type Page } from '@playwright/test';
import type { ViteDevServer } from 'vite';
import type { DeviceId } from '../src/lib/contracts/part.ts';
import type { Detection, ModelSpec, ScanBackend } from '../src/lib/contracts/scanner.ts';
import { DEVICE_IDS } from '../src/lib/data/devices.ts';
import { INPUT_SIZE } from '../src/lib/ml/letterbox.ts';
import { MIN_SCORE } from '../src/lib/ml/decode.ts';
import { overlap, SAME_OBJECT_OVERLAP } from '../src/lib/ml/overlaps.ts';
import {
	GRAPHICS_CARD,
	MISSING_PHOTOS,
	photosMissing,
	referencePhotos,
	servePhotos,
	startDevServer,
	type ReferencePhoto
} from './scanner-setup.ts';

/**
 * Do the browser's scans match the original models in Python? Compared before duplicates are removed.
 *
 * They can't be identical: browsers shrink photos a little differently, and the files use 16-bit numbers.
 * That changes scores by 0.02 on average, less than moving the photo by one pixel does (0.04).
 * Real mistakes change more: black instead of grey borders 0.05 on average and 0.25 at most, red and blue
 * swapped 0.11, and a photo that isn't centred, is stretched or has its axes swapped loses most parts.
 */
const MAX_MEAN_SCORE_DIFFERENCE = 0.035;
const MAX_SCORE_DIFFERENCE = 0.1;
/** Pixels of the 1280 px input. A stretched photo gives 40, one that isn't centred 160. */
const MAX_MEDIAN_BOX_DIFFERENCE = 12;
const MIN_OVERLAP = 0.8;

test.use({ launchOptions: GRAPHICS_CARD });

let dev: { server: ViteDevServer; url: string };
test.beforeAll(async () => void (dev = await startDevServer()));
test.afterAll(() => dev.server.close());

/** Runs in the page: the scanner's own steps, without removing duplicates. */
const scanAll = (page: Page, device: DeviceId, backend: ScanBackend, photos: string[]) =>
	page.evaluate(
		async ({ device, backend, photos }) => {
			const load = (file: string) => import(/* @vite-ignore */ `/src/lib/ml/${file}.ts`);
			const [{ createDetector }, { readPhotoPixels }, { toModelInput }, { decodeOutput }] = await Promise.all(
				['detector', 'photo-pixels', 'letterbox', 'decode'].map(load)
			);
			const { MODELS } = await import(/* @vite-ignore */ '/src/lib/data/models.ts' as string);
			const model: ModelSpec = MODELS[device];
			const bytes = new Uint8Array(await (await fetch(model.url)).arrayBuffer());
			const detector = await createDetector(backend, bytes);
			const found: Detection[][] = [];
			for (const photo of photos) {
				const { pixels, place } = await readPhotoPixels(await (await fetch(photo)).blob());
				found.push(decodeOutput(await detector.run(toModelInput(pixels)), place, model.labels));
			}
			await detector.release();
			return found;
		},
		{ device, backend, photos }
	);

/**
 * Two reasons why a find may be in one result and not in the other: its score is close to the 0.25 limit, or
 * the model found the object twice and merged the two (it does so from an overlap of 0.7, laptop_3 has 0.698).
 */
const isExplained = ({ label, score, box }: Detection, others: Detection[]) =>
	score < MIN_SCORE + MAX_SCORE_DIFFERENCE ||
	others.some((other) => other.label === label && overlap(other.box, box) > SAME_OBJECT_OVERLAP);

function compare(photo: ReferencePhoto, found: Detection[]) {
	const scale = INPUT_SIZE / Math.max(photo.width, photo.height);
	const size = [photo.width * scale, photo.height * scale];
	const left = [...found];
	const pairs: { score: number; box: number }[] = [];
	const onlyInPython: Detection[] = [];
	for (const expected of photo.detections) {
		const [best] = left
			.filter(({ label, box }) => label === expected.label && overlap(box, expected.box) >= MIN_OVERLAP)
			.sort((a, b) => overlap(b.box, expected.box) - overlap(a.box, expected.box));
		if (!best) {
			onlyInPython.push(expected);
			continue;
		}
		left.splice(left.indexOf(best), 1);
		const distances = best.box.map(
			(value, i) => Math.abs(value - (expected.box[i] ?? NaN)) * (size[i % 2] ?? NaN)
		);
		pairs.push({ score: Math.abs(best.score - expected.score), box: Math.max(...distances) });
	}
	const name = ({ label, score }: Detection) => `${photo.name} ${label} ${score.toFixed(3)}`;
	const unexplained = [
		...onlyInPython.filter((find) => !isExplained(find, found)),
		...left.filter((find) => !isExplained(find, photo.detections))
	];
	return {
		pairs,
		missing: onlyInPython.map(name),
		extra: left.map(name),
		unexplained: unexplained.map(name)
	};
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const median = (values: number[]) => values.toSorted((a, b) => a - b)[values.length >> 1] ?? 0;

for (const backend of ['webgpu', 'wasm'] as const)
	for (const device of DEVICE_IDS)
		test(`${backend} finds the same ${device} parts as Python`, async ({ page }, testInfo) => {
			test.skip(photosMissing, MISSING_PHOTOS);
			const photos = referencePhotos.filter((photo) => photo.device === device);
			await servePhotos(page);
			await page.goto(dev.url);
			const found = await scanAll(
				page,
				device,
				backend,
				photos.map(({ name }) => `/test-photos/${name}`)
			);
			const results = photos.map((photo, index) => compare(photo, found[index] ?? []));
			const pairs = results.flatMap((result) => result.pairs);
			const summary = {
				matched: pairs.length,
				meanScore: mean(pairs.map(({ score }) => score)),
				maxScore: Math.max(...pairs.map(({ score }) => score)),
				medianBox: median(pairs.map(({ box }) => box)),
				maxBox: Math.max(...pairs.map(({ box }) => box)),
				missing: results.flatMap(({ missing }) => missing),
				extra: results.flatMap(({ extra }) => extra)
			};
			testInfo.annotations.push({ type: 'comparison', description: JSON.stringify(summary) });
			console.log(backend, device, JSON.stringify(summary));
			expect(results.flatMap(({ unexplained }) => unexplained)).toEqual([]);
			expect(summary.meanScore).toBeLessThan(MAX_MEAN_SCORE_DIFFERENCE);
			expect(summary.maxScore).toBeLessThan(MAX_SCORE_DIFFERENCE);
			expect(summary.medianBox).toBeLessThan(MAX_MEDIAN_BOX_DIFFERENCE);
		});
