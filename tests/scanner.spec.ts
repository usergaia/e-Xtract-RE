import { expect, test, type Page } from '@playwright/test';
import type { Detection, ModelSpec, Scanner, ScanProgress } from '../src/lib/contracts/scanner.ts';
import { startDevServer, type DevServer } from './dev-server.ts';
import { GRAPHICS_CARD, MISSING_PHOTOS, photosMissing, servePhotos } from './scanner-setup.ts';

/** The scanner as the screens use it, through createScanner(). */
declare global {
	interface Window {
		scanner: Scanner;
		photo: Blob;
		model: ModelSpec;
	}
}

const PHOTO = '/test-photos/laptop_6.jpg';

test.use({ launchOptions: GRAPHICS_CARD });
test.skip(photosMissing, MISSING_PHOTOS);

let dev: DevServer;
test.beforeAll(async () => void (dev = await startDevServer()));
test.afterAll(() => dev.close());

async function openScanner(page: Page) {
	await page.goto(dev.url);
	await page.evaluate(async (photo) => {
		const { createScanner } = await import(/* @vite-ignore */ '/src/lib/ml/index.ts' as string);
		const { MODELS } = await import(/* @vite-ignore */ '/src/lib/data/models.ts' as string);
		window.model = MODELS.laptop;
		window.scanner = createScanner();
		window.photo = await (await fetch(photo)).blob();
	}, PHOTO);
}
test.beforeEach(async ({ page }) => {
	await servePhotos(page);
	await openScanner(page);
});

/** Scans and returns the result, or the error's code, with the stages it went through. */
const scan = (page: Page, change: Partial<ModelSpec> = {}) =>
	page.evaluate(async (change) => {
		const model = { ...window.model, ...change };
		const progress: ScanProgress[] = [];
		const onProgress = (step: ScanProgress) => void progress.push(step);
		const result = await window.scanner
			.scan({ photo: window.photo, model, onProgress })
			.catch(({ code }: { code: string }) => ({ code }));
		const stages = progress.map(({ stage }) => stage).filter((stage, i, all) => stage !== all[i - 1]);
		return { stages, progress, detections: [] as Detection[], backend: '', code: '', ...result };
	}, change);
const isDownloaded = (page: Page) => page.evaluate(() => window.scanner.isDownloaded(window.model));

test('downloads a model once and keeps it loaded', async ({ page }) => {
	const downloads: string[] = [];
	page.on('request', (request) => request.url().endsWith('.onnx') && downloads.push(request.url()));
	expect(await isDownloaded(page)).toBe(false);

	const first = await scan(page);
	expect(first.stages).toEqual(['downloading', 'preparing', 'scanning']);
	expect(first.progress.length).toBeLessThan(110);
	expect(first).toMatchObject({ backend: 'webgpu', photoSize: { width: 1600, height: 1200 } });
	expect(await isDownloaded(page)).toBe(true);
	expect((await scan(page)).stages).toEqual(['scanning']);

	await openScanner(page);
	expect(await isDownloaded(page)).toBe(true);
	expect((await scan(page)).stages).toEqual(['preparing', 'scanning']);
	expect(downloads).toHaveLength(1);
});

test('writes no errors to the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
	expect(await scan(page)).toMatchObject({ backend: 'webgpu', code: '' });
	expect(errors).toEqual([]);
});

test('replaces a stored model that got damaged', async ({ page }) => {
	const { detections } = await scan(page);
	expect(detections).toHaveLength(4);
	await page.evaluate(async () => {
		const cache = await caches.open('e-xtract-models');
		const [request] = await cache.keys();
		const stored = request && (await cache.match(request));
		if (!stored) throw new Error('No stored model');
		const bytes = new Uint8Array(await stored.arrayBuffer());
		bytes.fill(0, bytes.length / 2, bytes.length / 2 + 1000); // numbers inside the model: no engine notices
		await cache.put(request, new Response(bytes));
	});
	await openScanner(page);
	expect(await scan(page)).toMatchObject({ detections, stages: ['downloading', 'preparing', 'scanning'] });
	await openScanner(page);
	expect((await scan(page)).stages).toEqual(['preparing', 'scanning']);
});

test('finishes on the processor when the graphics card fails', async ({ page }) => {
	// An engine file that isn't one makes WebGPU fail while it starts.
	await page.route(/jspi\.wasm$/, (route) =>
		route.fulfill({ contentType: 'application/wasm', body: 'broken' })
	);
	expect(await scan(page)).toMatchObject({ backend: 'wasm', code: '' });
	expect(await scan(page)).toMatchObject({ backend: 'wasm', stages: ['scanning'] });
});

test('refuses a wrong or missing model file and works afterwards', async ({ page }) => {
	expect((await scan(page, { sha256: 'something else' })).code).toBe('download-failed');
	expect((await scan(page, { url: '/models/missing.onnx' })).code).toBe('download-failed');
	expect(await isDownloaded(page)).toBe(false);
	expect((await scan(page)).code).toBe('');
});

test('tells that a file is not a photo, before it downloads anything', async ({ page }) => {
	const photo = await page.evaluateHandle(() => window.photo);
	await page.evaluate(() => (window.photo = new Blob(['not a photo'], { type: 'image/jpeg' })));
	expect(await scan(page)).toMatchObject({ code: 'unreadable-photo', stages: [] });
	await page.evaluate((good) => (window.photo = good), photo);
	expect((await scan(page)).code).toBe('');
});

test('stops at once when cancelled, in every stage, and works afterwards', async ({ page }) => {
	const cancelled = await page.evaluate(async () => {
		const results = [];
		for (const stage of ['downloading', 'preparing', 'scanning']) {
			const controller = new AbortController();
			const reason = new Error(stage);
			let stopped = 0;
			const onProgress = (progress: ScanProgress) => {
				if (progress.stage !== stage || controller.signal.aborted) return;
				stopped = performance.now();
				controller.abort(reason);
			};
			const error = await window.scanner
				.scan({ photo: window.photo, model: window.model, signal: controller.signal, onProgress })
				.catch((error: unknown) => error);
			results.push({ sameReason: error === reason, milliseconds: performance.now() - stopped });
		}
		return results;
	});
	expect(cancelled.map(({ sameReason }) => sameReason)).toEqual([true, true, true]);
	for (const { milliseconds } of cancelled) expect(milliseconds).toBeLessThan(20);
	expect((await scan(page)).code).toBe('');
});

test('turns a photo upright when the camera only noted its direction', async ({ page }) => {
	await page.evaluate(async () => {
		// Exif block that says "turn right to view" (orientation 6), right after the start of the JPEG.
		const exif = [0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8];
		const entry = [0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0];
		const jpeg = new Uint8Array(await window.photo.arrayBuffer());
		const parts = [jpeg.slice(0, 2), new Uint8Array([...exif, ...entry]), jpeg.slice(2)];
		window.photo = new Blob(parts, { type: 'image/jpeg' });
	});
	expect(await scan(page)).toMatchObject({ photoSize: { width: 1200, height: 1600 } });
});
