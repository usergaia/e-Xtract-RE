import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Download, type Page } from '@playwright/test';
import { arrangeRows } from '../src/lib/scan/picture-rows.ts';

export const LAPTOP_PHOTO = 'tests/photos/laptop_6.jpg';
/** The first scan loads the model and the engine, which takes a while. */
const SCAN_LIMIT = { timeout: 40_000 };

export type Upload = string | { name: string; mimeType: string; buffer: Buffer };

export const needsLaptopPhoto = () =>
	test.skip(!existsSync(LAPTOP_PHOTO), `${LAPTOP_PHOTO} is missing. Test photos are local only.`);

/** Call once in a test file: a mistake in the page's code fails the test, also when nobody would see it. */
export function failOnPageErrors() {
	let errors: string[] = [];
	test.beforeEach(({ context }) => {
		errors = [];
		context.on('weberror', (problem) => errors.push(problem.error().message));
	});
	test.afterEach(() => expect(errors).toEqual([]));
}

export const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const partLinks = (page: Page) => page.locator('main li a[href^="/scan/part?"]');

/** The line around a part in the photo. */
export async function lineAround(page: Page, name: string) {
	const address = await partLinks(page).filter({ hasText: name }).getAttribute('href');
	return page.locator(`main div[aria-hidden] a[href="${address}"] > *`).last();
}

/** The names in the list of parts, in their order. Battery and fan score almost the same, so it can vary. */
export const partNames = async (page: Page) =>
	(await partLinks(page).allTextContents()).map((name) => name.trim().replace(/\s+/g, ' '));

export const parts = (page: Page) => partLinks(page).all();

export async function openPart(page: Page, name: string) {
	await partLinks(page).filter({ hasText: name }).click();
	await expect(heading(page)).toHaveText(name);
}

/** From the home of the scan screens to a chosen photo. */
export async function upload(page: Page, device: string, photo: Upload) {
	await page.goto('/scan');
	await page.getByRole('button', { name: device }).click();
	await expect(page).toHaveURL('/scan/safety');
	await page.getByRole('link', { name: 'Continue' }).click();
	await expect(page).toHaveURL('/scan/photo');
	await page.getByLabel('Upload photo').setInputFiles(photo);
}

/** Scans the sample laptop and stops at the one part the scanner isn't sure about. */
export async function scanLaptop(page: Page) {
	await upload(page, 'Laptop', LAPTOP_PHOTO);
	await expect(page).toHaveURL('/scan/check', SCAN_LIMIT);
	await expect(heading(page)).toHaveText('Is this an NVMe SSD?');
}

/** The same, with every part named. */
export async function scanLaptopFully(page: Page) {
	await scanLaptop(page);
	await page.getByRole('button', { name: 'No', exact: true }).click();
	await page.getByRole('button', { name: 'Wi-Fi card', exact: true }).click();
	await expect(heading(page)).toHaveText('4 parts found');
}

/** A photo drawn in the browser: plain grey, or with the sample laptop in the middle. */
export async function makePhoto(page: Page, width: number, height: number, inside?: Buffer): Promise<Upload> {
	const drawing = await page.evaluate(
		async ({ width, height, inside }) => {
			const canvas = document.createElement('canvas');
			Object.assign(canvas, { width, height });
			const context = canvas.getContext('2d');
			if (!context) throw new Error('No 2D canvas');
			context.fillStyle = '#888';
			context.fillRect(0, 0, width, height);
			if (inside) {
				const image = new Image();
				image.src = `data:image/jpeg;base64,${inside}`;
				await image.decode();
				const shown = (width * image.height) / image.width;
				context.drawImage(image, 0, (height - shown) / 2, width, shown);
			}
			return canvas.toDataURL('image/jpeg').split(',')[1] ?? '';
		},
		{ width, height, inside: inside?.toString('base64') }
	);
	return { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(drawing, 'base64') };
}

/** There are photos, and none is blank. Example photos further down that wait for scrolling don't count. */
export async function expectPhotos(page: Page) {
	const photos = () =>
		page.evaluate(() => {
			const images = [...document.querySelectorAll<HTMLImageElement>('main img')];
			const wanted = images.filter(({ loading }) => loading !== 'lazy');
			const blank = wanted.filter(({ complete, naturalWidth }) => !complete || !naturalWidth);
			return { some: wanted.length > 0, blank: blank.length };
		});
	await expect.poll(photos).toEqual({ some: true, blank: 0 });
}

/** Test browsers never hide a tab, so this tells the page what it hears when someone comes back to it. */
export const comeBackTo = (page: Page) =>
	page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));

/** Counts the addresses given to photos. The browser keeps a photo in memory for as long as it has one. */
export async function watchPhotoAddresses(page: Page) {
	await page.addInitScript(() => {
		const inUse = new Set<string>();
		const { createObjectURL, revokeObjectURL } = URL;
		URL.createObjectURL = (photo) => {
			const url = createObjectURL(photo);
			inUse.add(url);
			return url;
		};
		URL.revokeObjectURL = (url) => {
			inUse.delete(url);
			revokeObjectURL(url);
		};
		Object.assign(window, { photoAddresses: inUse });
	});
	return () =>
		page.evaluate(() => (window as unknown as { photoAddresses: Set<string> }).photoAddresses.size);
}

/** In the saved image, where each part of the open list should be: a photo has many colours, paint has one. */
export async function coloursInSavedImage(page: Page, download: Download) {
	const crops = page.locator('main li a span[style*="--ratio"]');
	const ratios = await crops.evaluateAll((spans) =>
		spans.map((span) => Number(getComputedStyle(span).getPropertyValue('--ratio')))
	);
	const image = readFileSync(await download.path()).toString('base64');
	return page.evaluate(
		async ({ image, places }) => {
			const picture = new Image();
			picture.src = `data:image/png;base64,${image}`;
			await picture.decode();
			const context = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
			if (!context) throw new Error('No 2D canvas');
			context.drawImage(picture, 0, 0);
			return places.map(({ left, top, width, height }) => {
				const { data } = context.getImageData(left, top, width, height);
				return new Set(new Uint32Array(data.buffer)).size;
			});
		},
		{ image, places: arrangeRows(ratios).places }
	);
}

/** Nothing sticks out sideways, and everything to press is big enough for a finger. */
export async function expectFits(page: Page) {
	const problems = await page.evaluate(() => {
		const { scrollWidth, clientWidth } = document.documentElement;
		const small = [...document.querySelectorAll('main button, main .button, main input:not([type=file])')]
			.filter((item) => item.getBoundingClientRect().height < 43.5)
			.map((item) => item.textContent?.trim());
		return { tooWide: Math.max(0, scrollWidth - clientWidth), small };
	});
	expect(problems).toEqual({ tooWide: 0, small: [] });
}
