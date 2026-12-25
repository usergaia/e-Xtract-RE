import { expect, test } from '@playwright/test';
import type { ViteDevServer } from 'vite';
import type { Scan } from '../src/lib/contracts/storage.ts';
import { startDevServer } from './scanner-setup.ts';

/** What the unit tests can't show: a real browser keeping photos, and running out of room. */
const ROOM = 3_000_000;
const PHOTO_BYTES = 1_000_000;

let dev: { server: ViteDevServer; url: string };
test.beforeAll(async () => void (dev = await startDevServer()));
test.afterAll(() => dev.server.close());

test('keeps photos after a reload and tells when there is no room left', async ({ page, context }) => {
	const store = '/src/lib/storage/index.ts';
	await page.goto(dev.url);
	const session = await context.newCDPSession(page);
	const origin = new URL(dev.url).origin;
	await session.send('Storage.overrideQuotaForOrigin', { origin, quotaSize: ROOM });

	const failure = await page.evaluate(
		async ({ store, bytes }) => {
			const scans = (await import(/* @vite-ignore */ store)).createScanStore();
			for (let index = 0; index < 10; index++) {
				const blob = new Blob([crypto.getRandomValues(new Uint8Array(1000)), new Uint8Array(bytes)]);
				const photo = { blob, width: 4, height: 3 };
				const scan: Scan = { id: `scan-${index}`, device: 'laptop', createdAt: index, photo, parts: [] };
				const error = await scans.save(scan).catch((error: Error) => error);
				if (error) return { name: error.name, index };
			}
			return null;
		},
		{ store, bytes: PHOTO_BYTES }
	);
	expect(failure?.name).toBe('StorageFullError');

	await page.reload();
	const sizes = await page.evaluate(async (store) => {
		const scans: Scan[] = await (await import(/* @vite-ignore */ store)).createScanStore().list();
		return Promise.all(scans.map(async ({ photo }) => (await photo.blob.arrayBuffer()).byteLength));
	}, store);
	expect(sizes).toEqual(Array(failure?.index).fill(PHOTO_BYTES + 1000));
});
