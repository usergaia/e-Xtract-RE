import { expect, test } from '@playwright/test';
import {
	expectPhotos,
	failOnPageErrors,
	heading,
	LAPTOP_PHOTO,
	makePhoto,
	needsLaptopPhoto,
	scanLaptop,
	upload
} from './scan-helpers.ts';

/** No connection, no storage, no patience. */
const MODEL_FILE = /\.onnx$/;
failOnPageErrors();

test('after a failed download, "Try again" scans the same photo', async ({ page }) => {
	needsLaptopPhoto();
	await page.route(MODEL_FILE, (route) => route.abort());
	await upload(page, 'Laptop', LAPTOP_PHOTO);
	await expect(page.getByRole('alert')).toHaveText(
		'The scanner couldn’t download. Check your connection and try again.'
	);
	await expect(heading(page)).toBeFocused();
	await expectPhotos(page);
	await page.unroute(MODEL_FILE);
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page).toHaveURL('/scan/check', { timeout: 40_000 });
});

test('without storage everything works, and the person hears about it once', async ({ page }) => {
	needsLaptopPhoto();
	await page.addInitScript(() => {
		IDBFactory.prototype.open = () => {
			throw new DOMException('Blocked', 'SecurityError');
		};
	});
	const problem = 'This browser doesn’t let e-Xtract save scans.';
	await scanLaptop(page);
	await expect(page.getByRole('status')).toHaveText(problem);
	await page.getByRole('button', { name: 'Yes' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	await expect(page.getByRole('status')).toBeEmpty();
	await expectPhotos(page);
	await page.getByRole('link', { name: 'Done' }).click();
	await expect(page.getByRole('main').getByText(problem)).toBeVisible();
});

test('leaving the photo screen stops the scan', async ({ page }) => {
	await page.route(MODEL_FILE, () => {}); // a download that never ends
	await page.goto('/scan');
	await upload(page, 'Laptop', await makePhoto(page, 800, 600));
	await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
	await expect.poll(() => page.workers().length).toBeGreaterThan(0);
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(page).toHaveURL('/scan/safety');
	await expect.poll(() => page.workers().length, { timeout: 10_000 }).toBe(0);
});
