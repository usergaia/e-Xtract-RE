import { expect, test } from '@playwright/test';
import {
	comeBackTo,
	expectPhotos,
	failOnPageErrors,
	heading,
	LAPTOP_PHOTO,
	makePhoto,
	needsLaptopPhoto,
	openPart,
	scanLaptop,
	scanLaptopFully,
	upload
} from './scan-helpers.ts';

/** No connection, a new release, no storage, no patience. */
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

test('after a new release, the page asks to be reloaded', async ({ page }) => {
	const oldScanner = /\/workers\/.*\.js$/;
	const version = '**/_app/version.json';
	await page.goto('/scan');
	const photo = await makePhoto(page, 800, 600);
	await page.route(oldScanner, (route) => route.fulfill({ status: 404 }));
	await page.route(version, (route) => route.fulfill({ json: { version: 'newer' } }));
	await upload(page, 'Laptop', photo);
	await expect(page.getByRole('alert')).toHaveText('Reload to get the new version of e-Xtract.');
	await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
	await page.unroute(oldScanner);
	await page.unroute(version);
	await page.getByRole('button', { name: 'Reload' }).click();
	await expect(heading(page)).toHaveText('Take a photo');
	await page.getByLabel('Upload photo').setInputFiles(photo);
	await expect(page).toHaveURL('/scan/parts', { timeout: 40_000 });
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

test('Cancel also counts while the finished scan is being saved', async ({ page }) => {
	needsLaptopPhoto();
	await page.addInitScript(() => {
		const { prototype } = IDBTransaction;
		const { set } = Object.getOwnPropertyDescriptor(prototype, 'oncomplete') ?? {};
		Object.defineProperty(prototype, 'oncomplete', {
			set(this: IDBTransaction, done: () => void) {
				const later = () => {
					document.title = 'saving';
					setTimeout(() => {
						done();
						document.title = 'saved';
					}, 1500);
				};
				set?.call(this, this.mode === 'readwrite' ? later : done);
			}
		});
	});
	await upload(page, 'Laptop', LAPTOP_PHOTO);
	await expect(page).toHaveTitle('saving', { timeout: 40_000 });
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(heading(page)).toHaveText('Take a photo');
	await expect(page).toHaveTitle('saved');
	await page.waitForTimeout(500); // where the app used to jump to the first question
	await expect(page).toHaveURL('/scan/photo');
});

test('two tabs with the same scan keep each other’s choices, and a deleted scan stays deleted', async ({
	page,
	context
}) => {
	needsLaptopPhoto();
	await scanLaptopFully(page);
	const other = await context.newPage();
	await other.goto('/scans');
	await other.getByRole('button', { name: 'Open' }).click();
	await openPart(other, 'Fan');
	await other.getByRole('button', { name: /^Keep/ }).click();

	await comeBackTo(page);
	await openPart(page, 'Battery');
	await page.getByRole('button', { name: /^Recycle/ }).click();
	await page.reload();
	await page.getByRole('link', { name: 'All parts' }).click();
	await expect(page.getByRole('link', { name: 'Fan Keep' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Battery Recycle' })).toBeVisible();

	await other.goto('/scans');
	await other.getByRole('button', { name: 'Delete' }).click();
	await expect(other.getByText('Your scans will show up here.')).toBeVisible();
	await comeBackTo(page);
	await expect(page).toHaveURL('/scan');
	await expect(page.getByRole('status')).toHaveText('Scan deleted');

	// The same for the list of past scans.
	await other.getByRole('button', { name: 'Undo' }).click();
	await expect(other.getByRole('button', { name: 'Open' })).toBeVisible();
	await page.goto('/scans');
	await expect(page.getByRole('button', { name: 'Open' })).toBeVisible();
	await other.getByRole('button', { name: 'Delete' }).click();
	await expect(other.getByText('Your scans will show up here.')).toBeVisible();
	await comeBackTo(page);
	await expect(page.getByText('Your scans will show up here.')).toBeVisible();
});

test('opening the camera for a close-up keeps a part that isn’t saved yet', async ({ page }) => {
	await scanLaptopFully(page);
	await page.getByRole('link', { name: 'Add a missing part' }).click();
	await page.getByRole('application').click();
	await page.getByLabel('Name').fill('LCD cable');
	const refreshed = page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 1000)));
	await comeBackTo(page); // the camera hides the page
	await refreshed;
	await expect(page.getByLabel('Name')).toHaveValue('LCD cable');
	await page.getByRole('button', { name: 'Add part' }).click();
	await expect(heading(page)).toHaveText('5 parts found');
});
