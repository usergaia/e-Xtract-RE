import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	coloursInSavedImage,
	expectFits,
	expectPhotos,
	failOnPageErrors,
	heading,
	LAPTOP_PHOTO,
	lineAround,
	makePhoto,
	needsLaptopPhoto,
	openPart,
	partNames,
	parts,
	scanLaptop,
	scanLaptopFully,
	upload
} from './scan-helpers.ts';

failOnPageErrors();

test('from the device to a plan for a part', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptop(page);
	await expect(page.getByText('1 of 1 to check')).toBeVisible();
	// The scanner is freed after the scan: a loaded model is too much for a phone. The browser takes a moment.
	await expect.poll(() => page.workers().length, { timeout: 10_000 }).toBe(0);
	await expect(heading(page)).toBeFocused();
	await expectFits(page);
	await page.getByRole('button', { name: 'No', exact: true }).click();
	await expect(heading(page)).toHaveText('What is it?');
	await expect(page.getByRole('button', { name: 'NVMe SSD' })).toHaveCount(0);
	await expectFits(page);
	await page.getByRole('button', { name: 'Wi-Fi card', exact: true }).click();

	await expect(page).toHaveURL('/scan/parts');
	await expect(heading(page)).toHaveText('4 parts found');
	expect((await partNames(page)).toSorted()).toEqual(['Battery', 'Fan', 'NVMe SSD', 'Wi-Fi card']);
	await expect(page.getByRole('link', { name: 'Add a missing part' })).toBeVisible();
	await expectFits(page);

	await openPart(page, 'Battery');
	await expect(heading(page)).toBeFocused();
	await expect(page.getByText('Don’t jab the battery')).toBeVisible();
	await expect(page.getByRole('button', { name: /^Sell/ })).toHaveCount(0);
	await page.getByRole('button', { name: /^Recycle/ }).click();
	await expect(page.getByText('tape battery terminals')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Open Google Maps' })).toHaveAttribute('target', '_blank');
	await expectFits(page);

	const next = page.getByRole('link', { name: /^Next: / });
	const nextName = ((await next.textContent()) ?? '').trim().replace('Next: ', '');
	await next.click();
	await expect(heading(page)).toHaveText(new RegExp(nextName, 'i'));
	await page.getByRole('link', { name: 'All parts' }).click();
	await openPart(page, 'Fan');
	await page.getByRole('button', { name: /^Sell/ }).click();
	await expect(page.getByRole('link', { name: 'See prices on Carousell' })).toHaveAttribute(
		'href',
		/carousell\.ph\/search\/Laptop%20fan/
	);
	await page.getByRole('link', { name: 'All parts' }).click();
	await expect(page.getByRole('link', { name: 'Battery Recycle' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Fan Sell' })).toBeVisible();

	const saving = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Save image' }).click();
	const download = await saving;
	expect(download.suggestedFilename()).toBe('e-xtract-parts.png');
	await expect(page.getByRole('status')).toHaveText('Image saved');
	const colours = await coloursInSavedImage(page, download);
	expect(colours).toHaveLength(4);
	expect(Math.min(...colours)).toBeGreaterThan(500);
});

test('not sure: compare with examples, now or later', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptop(page);
	await page.getByRole('button', { name: 'Not sure' }).click();
	await expect(heading(page)).toHaveText('Which one looks like yours?');
	const examples = page.locator('main button:has(img)');
	await expect(examples).toHaveText(['NVMe SSD', 'Wi-Fi card', 'RAM', 'SATA SSD']);
	await expectFits(page);

	await page.goBack();
	await expect(heading(page)).toHaveText('Is this an NVMe SSD?');
	await page.getByRole('button', { name: 'Not sure' }).click();
	await page.getByRole('button', { name: 'None of these' }).click();
	await expect(heading(page)).toHaveText('What is it?');
	await expect(page.getByRole('button', { name: 'RAM', exact: true })).toHaveCount(0);
	await page.getByRole('button', { name: 'Back' }).click();
	await page.getByRole('button', { name: 'Not sure' }).click();
	await page.getByRole('button', { name: 'Still not sure' }).click();

	const unsurePart = page.getByRole('link', { name: 'Possibly an NVMe SSD Not confirmed' });
	await expect(unsurePart).toBeVisible();
	await page.mouse.move(0, 0);
	const warning = await unsurePart
		.getByText('Not confirmed')
		.evaluate((words) => getComputedStyle(words).color);
	await expect(await lineAround(page, 'Possibly')).toHaveCSS('color', warning);
	await expect(await lineAround(page, 'Fan')).not.toHaveCSS('color', warning);
	await page.getByRole('link', { name: 'Possibly an NVMe SSD' }).click();
	await expect(heading(page)).toHaveText('Possibly an NVMe SSD');
	await expect(page.getByRole('button', { name: /^Sell/ })).toHaveCount(0);
	await page.getByRole('link', { name: 'Compare photos' }).click();
	await expect(heading(page)).toHaveText('Which one looks like yours?');
	await examples.filter({ hasText: 'Wi-Fi card' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	expect(await partNames(page)).toContain('Wi-Fi card');
	// Back must not lead into a question that is already answered.
	await page.goBack();
	await expect(heading(page)).toHaveText('Wi-Fi card');
});

test('remove a part, undo, add one and edit one', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptopFully(page);
	const before = await partNames(page);
	await openPart(page, 'Fan');
	await page.getByRole('button', { name: 'Remove from list' }).click();
	await expect(heading(page)).toHaveText('3 parts found');
	await expect(page.getByRole('status')).toContainText('Fan removed');
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	await expect(heading(page)).toBeFocused();
	expect(await partNames(page)).toEqual(before);

	await page.getByRole('link', { name: 'Add a missing part' }).click();
	await expect(heading(page)).toHaveText('Mark the part');
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(heading(page)).toHaveText('4 parts found');

	await openPart(page, 'Fan');
	await page.getByRole('link', { name: 'Edit' }).click();
	await expect(heading(page)).toHaveText('Edit part');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page).toHaveURL(/\/scan\/part\?id=/);
	await expect(page.getByRole('status')).toHaveText('Changes saved');
});

test('labels in the photo never cover each other', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptopFully(page);
	const overlaps = () =>
		page.evaluate(() => {
			const shown = [...document.querySelectorAll('main div[aria-hidden] > span')]
				.filter((label) => getComputedStyle(label).opacity !== '0')
				.map((label) => label.getBoundingClientRect());
			const cover = (a: DOMRect, b: DOMRect) =>
				a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
			return {
				shown: shown.length,
				covered: shown.some((a, i) => shown.some((b, j) => j > i && cover(a, b)))
			};
		});
	await expect.poll(async () => (await overlaps()).shown).toBeGreaterThan(1);
	expect((await overlaps()).covered).toBe(false);
	for (const part of await parts(page)) {
		await part.focus();
		expect((await overlaps()).covered).toBe(false);
	}
});

test('a photo without parts', async ({ page }) => {
	await page.goto('/scan');
	await upload(page, 'Router', await makePhoto(page, 800, 600));
	await expect(heading(page)).toHaveText('No parts found', { timeout: 40_000 });
	await expect(page.getByRole('link', { name: 'Mark a part' })).toBeVisible();
	await expectFits(page);
	await page.getByRole('link', { name: 'Try again' }).click();
	await expect(page).toHaveURL('/scan/photo');
	await page.goto('/scans');
	await expect(page.getByText('Your scans will show up here.')).toBeVisible();
});

test('a tall photo keeps its shape and fits', async ({ page }) => {
	needsLaptopPhoto();
	await page.goto('/scan');
	await upload(page, 'Laptop', await makePhoto(page, 1080, 1920, readFileSync(LAPTOP_PHOTO)));
	await expect(page).toHaveURL(/\/scan\/(check|parts)/, { timeout: 40_000 });
	while (page.url().endsWith('/check')) {
		await expectFits(page);
		await page.getByRole('button', { name: 'Yes' }).click();
		await page.waitForTimeout(500);
	}
	await expect(heading(page)).toContainText('found');
	const stage = await page.locator('main img').first().boundingBox();
	const window = page.viewportSize();
	expect((stage?.width ?? 0) / (stage?.height ?? 1)).toBeCloseTo(1080 / 1920, 1);
	expect(stage?.height).toBeLessThanOrEqual(window?.height ?? 0);
	await expectFits(page);
});

test('a file that is not a photo, and cancelling', async ({ page }) => {
	await upload(page, 'Laptop', {
		name: 'notes.jpg',
		mimeType: 'image/jpeg',
		buffer: Buffer.from('no photo')
	});
	await expect(page.getByRole('alert')).toHaveText('That photo couldn’t be opened. Try another one.');
	await expectPhotos(page);
	await page.getByLabel('Upload photo').setInputFiles(await makePhoto(page, 800, 600));
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(heading(page)).toHaveText('Take a photo');
	await expect(heading(page)).toBeFocused();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('opening an address too early leads to the start', async ({ page }) => {
	for (const early of ['parts', 'check', 'part?id=x', 'edit', 'guide?id=x', 'photo', 'safety']) {
		await page.goto(`/scan/${early}`);
		await expect(page).toHaveURL('/scan');
	}
});

test('past scans: open, delete, undo', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptopFully(page);
	await page.getByRole('link', { name: 'Done' }).click();
	const scans = page.getByRole('main').getByRole('listitem');
	await expect(scans).toHaveCount(1);
	await expect(scans).toContainText('Laptop');
	await expectFits(page);
	await page.getByRole('button', { name: 'Delete' }).click();
	await expect(page.getByText('Your scans will show up here.')).toBeVisible();
	await expect(heading(page)).toBeFocused();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(scans).toContainText('4 parts found');
	await expect(heading(page)).toBeFocused();
	await page.getByRole('button', { name: 'Open' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	await expectPhotos(page);
});

test('reloading in the middle loses nothing', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptop(page);
	await page.reload();
	await expect(heading(page)).toHaveText('Is this an NVMe SSD?');
	await page.getByRole('button', { name: 'Yes' }).click();
	await openPart(page, 'Battery');
	await page.getByRole('button', { name: /^Keep/ }).click();
	await page.reload();
	await expect(page.getByRole('button', { name: /^Keep/ })).toHaveAttribute('aria-pressed', 'true');
	await page.goto('/scan/parts');
	await expect(heading(page)).toHaveText('4 parts found');
});
