import { expect, test } from '@playwright/test';
import { DEVICE_PHOTOS } from '../src/lib/data/credits.ts';
import { referenceCredits } from '../src/lib/data/references.ts';
import { expectPhotos } from './scan-helpers.ts';

test('home page shows the way to a scan and asks no other site for anything', async ({ page, baseURL }) => {
	const elsewhere: string[] = [];
	page.on('request', (request) => {
		if (!request.url().startsWith(baseURL ?? '') && !/^(data|blob):/.test(request.url()))
			elsewhere.push(request.url());
	});
	const response = await page.goto('/');
	expect(response?.headers()['cross-origin-embedder-policy']).toBe('credentialless');
	expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('See what’s inside your device');
	await expect(page.getByRole('link', { name: 'Photo credits' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await expectPhotos(page);
	expect(elsewhere).toEqual([]);
	await page.getByRole('link', { name: 'Start a scan' }).click();
	await expect(page).toHaveURL('/scan');
	await expect(page.getByRole('link', { name: 'Photo credits' })).toHaveCount(0);
});

test('credits list every photo with its license', async ({ page }) => {
	await page.goto('/credits');
	const photos = page.locator('main li');
	const pages = new Set([...DEVICE_PHOTOS, ...referenceCredits()].map(({ credit }) => credit.url));
	for (const url of pages) await expect(photos.locator(`a[href="${url}"]`)).toHaveCount(1);
	expect(await photos.count()).toBe(pages.size);
	await expect(photos.filter({ hasText: /CC BY|Public domain|CC0/ })).toHaveCount(await photos.count());
});
