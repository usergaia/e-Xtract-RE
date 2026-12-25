import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

export const LAPTOP_PHOTO = 'tests/photos/laptop_6.jpg';
/** The first scan loads the model and the engine, which takes a while with the real scanner. */
const SCAN_LIMIT = { timeout: 40_000 };

export type Upload = string | { name: string; mimeType: string; buffer: Buffer };

export const needsLaptopPhoto = () =>
	test.skip(!existsSync(LAPTOP_PHOTO), `${LAPTOP_PHOTO} is missing. Test photos are local only.`);

export const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const partLinks = (page: Page) => page.locator('main li a[href^="/scan/part?"]');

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

/** The stand-in store forgets everything on reload. The real one uses the browser's database. */
export async function needsRealStore(page: Page) {
	const databases = await page.evaluate(async () => (await indexedDB.databases()).length);
	test.skip(databases === 0, 'Scans are not saved yet: storage is still the stand-in.');
}
