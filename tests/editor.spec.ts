import { expect, test, type Page } from '@playwright/test';
import type { Box, Part, Point } from '../src/lib/contracts/part.ts';
import { startDevServer, type DevServer } from './dev-server.ts';

/** "Mark the part" on its own, on wide and tall photos, at desktop and phone size. */
const SHAPES = {
	wide: { width: 1600, height: 1200 },
	tall: { width: 900, height: 1600 }
};
/** No close-up: photos can't be handed over to the page. */
type FoundPart = Part & { closeUp: null };
const FOUND: FoundPart = {
	id: 'found',
	label: 'ssd-nvme',
	customName: null,
	status: 'to-check',
	score: 0.6,
	box: [0.2, 0.2, 0.5, 0.4],
	outline: null,
	drawnByHand: false,
	closeUp: null,
	plan: 'sell'
};

let dev: DevServer;
test.beforeAll(async () => void (dev = await startDevServer()));
test.afterAll(() => dev.close());

test.beforeEach(async ({ page }) => {
	const body = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">
		<body><main><div class="wrap"></div></main><script type="module" src="/tests/editor-page.ts"></script>`;
	await page.route('**/editor-test', (route) => route.fulfill({ contentType: 'text/html', body }));
	await page.goto(`${dev.url}editor-test`);
	await page.waitForFunction(() => 'openEditor' in window);
});

const open = (page: Page, shape: keyof typeof SHAPES = 'wide', part: FoundPart | null = null) =>
	page.evaluate((options) => window.openEditor(options), { ...SHAPES[shape], part });
const area = (page: Page) => page.getByRole('application');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const message = (page: Page) => page.getByRole('alert');

/** Drags with the mouse; points are fractions of the visible drawing area. */
async function drag(page: Page, ...points: Point[]) {
	await area(page).scrollIntoViewIfNeeded();
	const place = await area(page).boundingBox();
	if (!place) throw new Error('No drawing area');
	const [start, ...rest] = points.map(([x, y]) => [place.x + x * place.width, place.y + y * place.height]);
	await page.mouse.move(start?.[0] ?? 0, start?.[1] ?? 0);
	await page.mouse.down();
	for (const [x = 0, y = 0] of rest) await page.mouse.move(x, y, { steps: 5 });
	await page.mouse.up();
}

async function save(page: Page) {
	await page.locator('form button[type=submit]').click();
	return page.evaluate(() => window.saved);
}
const expectBox = (part: Part | null, expected: Box) =>
	expected.forEach((value, index) => expect(part?.box[index]).toBeCloseTo(value, 1.7));

for (const shape of ['wide', 'tall'] as const)
	test(`marks, moves and resizes a part on a ${shape} photo`, async ({ page }) => {
		await open(page, shape);
		await drag(page, [0.2, 0.3], [0.45, 0.6]);
		await drag(page, [0.3, 0.45], [0.4, 0.55]);
		await drag(page, [0.55, 0.7], [0.65, 0.8]);
		await button(page, 'Fan').click();
		const part = await save(page);
		expectBox(part, [0.3, 0.4, 0.65, 0.8]);
		expect(part).toMatchObject({ label: 'fan', status: 'confirmed', drawnByHand: true, score: null });
	});

test('asks for the place first and then for the name, and goes there', async ({ page }) => {
	await open(page);
	expect(await save(page)).toBeNull();
	await expect(message(page)).toHaveText('Mark the part in the photo first.');
	await expect(message(page)).toBeInViewport();
	await expect(area(page)).toBeFocused();
	await drag(page, [0.2, 0.2], [0.4, 0.4]);
	await expect(message(page)).toBeHidden();
	expect(await save(page)).toBeNull();
	await expect(message(page)).toContainText('name');
	await expect(page.getByLabel('Name')).toBeFocused();
	await button(page, 'Not sure').click();
	await expect(message(page)).toBeHidden();
	expect(await save(page)).toMatchObject({ label: null, customName: null, status: 'unsure' });
});

test('traces a shape and saves it under an own name', async ({ page }) => {
	await open(page, 'tall');
	await button(page, 'Freehand').click();
	await drag(page, [0.12, 0.2], [0.25, 0.12], [0.4, 0.2], [0.42, 0.4], [0.28, 0.5], [0.15, 0.42]);
	await page.getByLabel('Name').fill('LCD cable');
	await expect(page.getByText('It will be saved as “LCD cable”.')).toBeVisible();
	const part = await save(page);
	expectBox(part, [0.12, 0.12, 0.42, 0.5]);
	expect(part?.outline?.length).toBeGreaterThan(15);
	expect(part).toMatchObject({ label: null, customName: 'LCD cable', status: 'confirmed' });
});

test('zooms in for small parts and moves the photo', async ({ page }) => {
	await open(page);
	await expect(button(page, 'Move photo')).toHaveCount(0);
	await expect(button(page, 'Zoom out')).toBeDisabled();
	const plus = await button(page, 'Zoom in').boundingBox();
	await button(page, 'Zoom in').click();
	expect(await button(page, 'Zoom in').boundingBox()).toEqual(plus); // ready for the next tap
	await button(page, 'Zoom in').click();
	await button(page, 'Move photo').click();
	await drag(page, [0.8, 0.5], [0.3, 0.5]);
	await button(page, 'Box').click();
	await drag(page, [0.5, 0.5], [0.6, 0.6]);
	for (let press = 0; press < 2; press++) await button(page, 'Zoom out').click();
	await expect(button(page, 'Move photo')).toHaveCount(0);
	await button(page, 'Battery').click();
	// 2.56 times zoomed in: the middle, moved by half a screen, is at 0.5 + 0.5 / 2.56.
	expectBox(await save(page), [0.7, 0.5, 0.74, 0.54]);
});

test('edits a part that was found, and drops the plan to sell a battery', async ({ page }) => {
	await open(page, 'wide', FOUND);
	await expect(page.getByRole('heading', { name: 'Edit part' })).toBeVisible();
	await expect(page.getByLabel('Name')).toHaveValue('NVMe SSD');
	await expect(button(page, 'NVMe SSD')).toHaveAttribute('aria-pressed', 'true');
	expect(await save(page)).toEqual({ ...FOUND, status: 'confirmed' });
	await button(page, 'Battery').click();
	expect(await save(page)).toMatchObject({ id: 'found', label: 'battery', plan: null, score: null });
});

test('does everything with the keyboard', async ({ page }) => {
	await open(page);
	await page.keyboard.press('Tab');
	await expect(area(page)).toBeFocused();
	await page.keyboard.press('Enter');
	for (let press = 0; press < 5; press++) await page.keyboard.press('ArrowRight');
	for (let press = 0; press < 3; press++) await page.keyboard.press('Shift+ArrowDown');
	await page.getByLabel('Name').fill('fan');
	await page.keyboard.press('Enter');
	// Enter places a square of 88 px in the middle, and every press of an arrow key counts 6 px.
	const place = await area(page).boundingBox();
	const part = await page.evaluate(() => window.saved);
	const fromMiddle = part?.box.map(
		(value, index) => (value - 0.5) * ((index % 2 ? place?.height : place?.width) ?? 0)
	);
	expect(fromMiddle?.map(Math.round)).toEqual([-44 + 30, -44, 44 + 30, 44 + 18]);
	expect(part?.label).toBe('fan');
	await area(page).focus();
	await page.keyboard.press('Delete');
	await expect(button(page, 'Clear')).toBeDisabled();
});

test('uses a close-up photo, and goes back to the scan photo', async ({ page }) => {
	await open(page, 'wide', FOUND);
	const pick = async (width: number, height: number) => {
		const bytes = await page.evaluate(
			async ([width, height]) => [
				...new Uint8Array(await (await window.drawPhoto(width, height)).blob.arrayBuffer())
			],
			[width, height] as const
		);
		return { name: 'close-up.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(bytes) };
	};
	const input = page.locator('input[type=file]');
	await input.setInputFiles({
		name: 'notes.jpg',
		mimeType: 'image/jpeg',
		buffer: Buffer.from('not a photo')
	});
	await expect(message(page)).toContainText('couldn’t be opened');
	await expect(button(page, 'Clear')).toBeEnabled();

	await input.setInputFiles(await pick(600, 900));
	await expect(button(page, 'Use scan photo')).toBeVisible();
	await expect(button(page, 'Clear')).toBeDisabled();
	await drag(page, [0.3, 0.3], [0.5, 0.5]);
	const part = await save(page);
	expectBox(part, [0.3, 0.3, 0.5, 0.5]);
	expect(part?.closeUp).toMatchObject({ width: 600, height: 900 });

	await button(page, 'Use scan photo').click();
	await expect(button(page, 'Clear')).toBeDisabled();
	await area(page).click();
	expect((await save(page))?.closeUp).toBeNull();
});

test('leaves room on the screen, and every target is large enough for a finger', async ({ page }) => {
	for (const shape of ['wide', 'tall'] as const) {
		await open(page, shape);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		const place = await area(page).boundingBox();
		expect(place?.height).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) * 0.65 + 1);
		expect((place?.width ?? 0) / (place?.height ?? 1)).toBeCloseTo(
			SHAPES[shape].width / SHAPES[shape].height,
			1
		);
	}
	await area(page).click();
	const sizes = await page
		.locator('button:visible, label.button, input:not([type=file])')
		.evaluateAll((all) =>
			all.map((element) => ({
				name: element.textContent.trim(),
				height: element.getBoundingClientRect().height
			}))
		);
	expect(sizes.length).toBeGreaterThan(15);
	expect(sizes.filter(({ height }) => height < 44)).toEqual([]);
	const corners = page.locator('[data-on]:not([data-on=mark])');
	await expect(corners).toHaveCount(4);
	const touchArea = await corners.first().evaluate((corner) => {
		const { width, height } = getComputedStyle(corner, '::after');
		return { width, height };
	});
	expect(touchArea).toEqual({ width: '44px', height: '44px' });
});

test('taps and pinches', async ({ page, context, isMobile }) => {
	test.skip(!isMobile, 'Needs a touch screen');
	await open(page, 'tall');
	const place = await area(page).boundingBox();
	if (!place) throw new Error('No drawing area');
	const session = await context.newCDPSession(page);
	const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...points: Point[]) =>
		session.send('Input.dispatchTouchEvent', {
			type,
			touchPoints: points.map(([x, y], id) => ({
				x: place.x + x * place.width,
				y: place.y + y * place.height,
				id
			}))
		});
	await touch('touchStart', [0.45, 0.5]);
	await touch('touchStart', [0.45, 0.5], [0.55, 0.5]);
	for (const by of [0.05, 0.1, 0.15]) await touch('touchMove', [0.45 - by, 0.5], [0.55 + by, 0.5]);
	await touch('touchEnd');
	await expect(button(page, 'Move photo')).toBeVisible();
	await expect(button(page, 'Clear')).toBeDisabled(); // pinching draws nothing
	await touch('touchStart', [0.5, 0.5]);
	await touch('touchEnd');
	await expect(button(page, 'Clear')).toBeEnabled();
	await button(page, 'Fan').click();
	const part = await save(page);
	const width = ((part?.box[2] ?? 0) - (part?.box[0] ?? 0)) * place.width;
	expect(width).toBeCloseTo(88 / 4, 0); // a square of 88 px, four times zoomed in
});
