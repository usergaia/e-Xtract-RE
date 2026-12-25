import { expect, test } from '@playwright/test';
import {
	expectPhotos,
	failOnPageErrors,
	heading,
	needsLaptopPhoto,
	partNames,
	scanLaptop,
	scanLaptopFully
} from './scan-helpers.ts';

/** What someone can answer besides a name from the list, and what the list of parts makes of it. */
test.beforeEach(needsLaptopPhoto);
failOnPageErrors();

test('"Not a part" takes it off the list', async ({ page }) => {
	await scanLaptop(page);
	await page.getByRole('button', { name: 'No', exact: true }).click();
	await page.getByRole('button', { name: 'Not a part' }).click();
	await expect(heading(page)).toHaveText('3 parts found');
	expect((await partNames(page)).toSorted()).toEqual(['Battery', 'Fan', 'NVMe SSD']);
});

test('"Something else" forgets the wrong name and asks for the right one', async ({ page }) => {
	await scanLaptop(page);
	await page.getByRole('button', { name: 'No', exact: true }).click();
	await page.getByRole('button', { name: 'Something else' }).click();
	await expect(heading(page)).toHaveText('Edit part');
	await expect(page.getByLabel('Name')).toHaveValue('');
	// Someone who leaves without a name still finds the part in the list.
	await page.getByRole('link', { name: 'Back' }).click();
	await expect(heading(page)).toHaveText('Unknown part');
	await page.getByRole('link', { name: 'Edit' }).click();
	await page.getByLabel('Name').fill('LCD cable');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(heading(page)).toHaveText('LCD cable');
	await page.getByRole('link', { name: 'All parts' }).click();
	await expect(heading(page)).toHaveText('4 parts found');
	expect((await partNames(page)).toSorted()).toEqual(['Battery', 'Fan', 'LCD cable', 'NVMe SSD']);
});

test('a part marked by hand arrives in the list and is saved', async ({ page }) => {
	await scanLaptopFully(page);
	await page.getByRole('link', { name: 'Add a missing part' }).click();
	await page.getByRole('application').click();
	await page.getByLabel('Name').fill('LCD cable');
	await page.getByRole('button', { name: 'Add part' }).click();
	await expect(heading(page)).toHaveText('5 parts found');
	await expect(page.getByRole('status')).toHaveText('LCD cable added');
	expect(await partNames(page)).toContain('LCD cable');
	await page.reload();
	await expect(heading(page)).toHaveText('5 parts found');
	expect(await partNames(page)).toContain('LCD cable');
	await expectPhotos(page);
});
