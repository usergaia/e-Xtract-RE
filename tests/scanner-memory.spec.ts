import { execFileSync } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import type { ViteDevServer } from 'vite';
import type { DeviceId } from '../src/lib/contracts/part.ts';
import type { ModelSpec, Scanner } from '../src/lib/contracts/scanner.ts';
import { DEVICE_IDS } from '../src/lib/data/devices.ts';
import {
	GRAPHICS_CARD,
	MISSING_PHOTOS,
	photosMissing,
	servePhotos,
	startDevServer
} from './scanner-setup.ts';

/**
 * Memory has to stay flat, however many photos someone scans. Measured from outside, as the operating system
 * sees it, because a page can't see graphics memory. A forgotten input is 20 MB, so every number of scans below
 * would leak more than the limit. The browser itself lets about 100 MB of garbage pile up before it cleans up.
 */
const NOISE_MB = 200;

test.use({ launchOptions: GRAPHICS_CARD });
test.skip(photosMissing, MISSING_PHOTOS);

let dev: { server: ViteDevServer; url: string };
test.beforeAll(async () => void (dev = await startDevServer()));
test.afterAll(() => dev.server.close());

const megabytesOf = (ids: number[]) => {
	const [command, ...options] =
		process.platform === 'win32'
			? [
					'powershell',
					'-NoProfile',
					'-Command',
					`(Get-Process -Id ${ids}).PrivateMemorySize64 | % { $_ / 1KB }`
				]
			: ['ps', '-o', 'rss=', '-p', ids.join(',')];
	const kilobytes = execFileSync(command as string, options, { encoding: 'utf8' })
		.trim()
		.split(/\s+/);
	return Math.round(kilobytes.reduce((sum, value) => sum + Number(value), 0) / 1024);
};

/** Memory of all pages and of the graphics process together. */
async function memory(browser: Browser) {
	const session = await browser.newBrowserCDPSession();
	const { processInfo } = await session.send('SystemInfo.getProcessInfo');
	await session.detach();
	return megabytesOf(processInfo.filter(({ type }) => /renderer|gpu/i.test(type)).map(({ id }) => id));
}

const scanTimes = (page: Page, times: number, devices: DeviceId[]) =>
	page.evaluate(
		async ({ times, devices }) => {
			const shared = window as unknown as { scanner?: Scanner };
			const { createScanner } = await import(/* @vite-ignore */ '/src/lib/ml/index.ts' as string);
			const { MODELS } = await import(/* @vite-ignore */ '/src/lib/data/models.ts' as string);
			const models: ModelSpec[] = devices.map((device) => MODELS[device]);
			const scanner: Scanner = (shared.scanner ??= createScanner());
			const photo = await (await fetch('/test-photos/laptop_6.jpg')).blob();
			let backend = '';
			for (let index = 0; index < times; index++)
				({ backend } = await scanner.scan({ photo, model: models[index % models.length] as ModelSpec }));
			return backend;
		},
		{ times, devices }
	);

for (const { backend, warmUp, scans } of [
	{ backend: 'webgpu', warmUp: 10, scans: 60 },
	{ backend: 'wasm', warmUp: 2, scans: 12 }
])
	test(`memory stays flat on ${backend} and is given back`, async ({ page, browser }) => {
		if (backend === 'wasm') await page.route(/jspi\.wasm$/, (route) => route.fulfill({ body: 'broken' }));
		await servePhotos(page);
		await page.goto(dev.url);
		const before = await memory(browser);

		expect(await scanTimes(page, warmUp, ['laptop'])).toBe(backend);
		const warm = await memory(browser);
		await scanTimes(page, scans, ['laptop']);
		const afterScans = await memory(browser);

		await scanTimes(page, DEVICE_IDS.length, DEVICE_IDS);
		const allModels = await memory(browser);
		await scanTimes(page, DEVICE_IDS.length, DEVICE_IDS);
		const allModelsAgain = await memory(browser);

		await page.evaluate(() => (window as unknown as { scanner: Scanner }).scanner.dispose());
		await expect.poll(() => memory(browser)).toBeLessThan((before + warm) / 2);
		console.log(backend, { before, warm, afterScans, allModels, allModelsAgain, end: await memory(browser) });
		expect(afterScans).toBeLessThan(warm + NOISE_MB);
		expect(allModelsAgain).toBeLessThan(allModels + NOISE_MB);
	});
