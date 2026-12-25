import { expect, test, type Locator } from '@playwright/test';
import {
	expectPhotos,
	failOnPageErrors,
	heading,
	needsLaptopPhoto,
	openPart,
	scanLaptop,
	watchPhotoAddresses
} from './scan-helpers.ts';

failOnPageErrors();

async function placeOf(item: Locator) {
	const place = await item.boundingBox();
	if (!place) throw new Error('Not on the screen');
	return { ...place, centre: [place.x + place.width / 2, place.y + place.height / 2] as const };
}

test('photos can be seen on every screen, and are let go afterwards', async ({ page }) => {
	needsLaptopPhoto();
	const addressesInUse = await watchPhotoAddresses(page);
	await page.goto('/scan');
	await expectPhotos(page);
	await scanLaptop(page);
	await expectPhotos(page);
	await page.getByRole('button', { name: 'Not sure' }).click();
	await expect(heading(page)).toHaveText('Which one looks like yours?');
	await expectPhotos(page);
	await page.getByRole('button', { name: 'None of these' }).click();
	await expect(heading(page)).toHaveText('What is it?');
	await expectPhotos(page);
	await page.getByRole('button', { name: 'Something else' }).click();
	await expect(heading(page)).toHaveText('Edit part');
	await expectPhotos(page);
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(heading(page)).toHaveText('Unknown part');
	await page.getByRole('link', { name: 'All parts' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	await expectPhotos(page);
	await openPart(page, 'Fan');
	await expectPhotos(page);
	await page.getByRole('link', { name: 'Past scans' }).click();
	await expect(heading(page)).toHaveText('Past scans');
	await expectPhotos(page);
	expect(await addressesInUse()).toBeGreaterThan(0);

	await page.getByRole('link', { name: 'Sources' }).click();
	await expect(heading(page)).toHaveText('Sources');
	await expect.poll(addressesInUse).toBe(0);
});

test('the question zooms in on the part', async ({ page }) => {
	needsLaptopPhoto();
	await scanLaptop(page);
	const images = page.locator('main img');
	const photo = await placeOf(images.first());
	const opening = await placeOf(images.first().locator('..'));
	const part = await placeOf(images.nth(1).locator('..'));
	expect(photo.width / opening.width).toBeGreaterThan(2);
	expect(Math.abs(part.centre[0] - opening.centre[0])).toBeLessThan(opening.width / 10);
	expect(Math.abs(part.centre[1] - opening.centre[1])).toBeLessThan(opening.height / 10);
});
