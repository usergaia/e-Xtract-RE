import { expect, test, type Page } from '@playwright/test';
import { SOURCES } from '../src/lib/data/sources.ts';
import { expectFits, heading, needsLaptopPhoto, openPart, scanLaptopFully } from './scan-helpers.ts';

const IFIXIT = 'https://www.ifixit.com/api/**';
const FOUND = {
	results: [
		{
			title: 'Acer Aspire 5 Battery Replacement',
			url: 'https://www.ifixit.com/Guide/x/1',
			difficulty: 'Moderate'
		},
		{ title: 'A trap', url: 'https://example.org/' }
	]
};

const youtube = (page: Page) => page.getByRole('link', { name: 'Search on YouTube' });

test('guides from iFixit: found, nothing, failed', async ({ page }) => {
	needsLaptopPhoto();
	const asked: string[] = [];
	await page.route(IFIXIT, (route) => {
		asked.push(decodeURIComponent(route.request().url()));
		return route.fulfill({ json: FOUND, headers: { 'access-control-allow-origin': '*' } });
	});
	await scanLaptopFully(page);
	await openPart(page, 'Battery');
	await page.getByRole('link', { name: 'Find a guide' }).click();
	await expect(heading(page)).toHaveText('Battery removal guides');
	expect(asked).toEqual([]);

	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByText('Enter your device model first.')).toBeVisible();
	await expect(page.getByLabel('Device model')).toBeFocused();
	await page.getByLabel('Device model').fill('Acer Aspire 5');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('link', { name: 'Acer Aspire 5 Battery Replacement' })).toHaveAttribute(
		'href',
		'https://www.ifixit.com/Guide/x/1'
	);
	await expect(page.getByText('A trap')).toHaveCount(0);
	await expect(youtube(page)).toBeVisible();
	expect(asked).toEqual(['https://www.ifixit.com/api/2.0/search/Acer Aspire 5 battery?filter=guide&limit=6']);
	await expectFits(page);

	// The model is remembered: another part searches by itself.
	await page.unroute(IFIXIT);
	await page.route(IFIXIT, (route) =>
		route.fulfill({ json: { results: [] }, headers: { 'access-control-allow-origin': '*' } })
	);
	await page.getByRole('link', { name: 'Back' }).click();
	await page.getByRole('link', { name: 'All parts' }).click();
	await openPart(page, 'Fan');
	await page.getByRole('link', { name: 'Find a guide' }).click();
	await expect(page.getByLabel('Device model')).toHaveValue('Acer Aspire 5');
	await expect(page.getByRole('heading', { name: 'No guides found' })).toBeVisible();
	await expect(youtube(page)).toHaveAttribute('href', /Acer%20Aspire%205%20fan%20removal/);

	await page.unroute(IFIXIT);
	await page.route(IFIXIT, (route) => route.abort());
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Couldn’t load the guides' })).toBeVisible();
	await expect(youtube(page)).toBeVisible();
});

test('sources lists every source with a link', async ({ page }) => {
	await page.goto('/sources');
	const rows = page.getByRole('main').getByRole('listitem');
	await expect(rows).toHaveCount(SOURCES.length);
	for (const [index, { url }] of SOURCES.entries())
		await expect(rows.nth(index).getByRole('link')).toHaveAttribute('href', url);
	await expect(page.getByRole('link', { name: 'Photo credits' })).toHaveCount(0);
	await expectFits(page);
});
