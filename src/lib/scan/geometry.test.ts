import { describe, expect, it } from 'vitest';
import type { Box } from '#lib/contracts/part.ts';
import {
	areaSeenThrough,
	clipShape,
	cropArea,
	photoOf,
	photoSeenThrough,
	ratioOf,
	zoomOn,
	type Area
} from './geometry.ts';
import { makePart } from './testing.ts';

const area = (left: number, top: number, width: number, height: number): Area => ({
	left,
	top,
	width,
	height
});
const close = (actual: Area, expected: Area) => {
	for (const side of ['left', 'top', 'width', 'height'] as const)
		expect(actual[side], side).toBeCloseTo(expected[side], 6);
};

describe('cropArea', () => {
	const box: Box = [0.2, 0.4, 0.6, 0.6];

	it('gives found parts a little air', () => {
		close(cropArea(makePart({ box })), area(0.188, 0.394, 0.424, 0.212));
	});

	it('stays inside the photo', () => {
		close(cropArea(makePart({ box: [0, 0, 1, 1] })), area(0, 0, 1, 1));
	});

	it('shows hand-drawn boxes and shapes exactly', () => {
		close(cropArea(makePart({ box, drawnByHand: true })), area(0.2, 0.4, 0.4, 0.2));
		close(cropArea(makePart({ box, outline: [[0, 0]] })), area(0.2, 0.4, 0.4, 0.2));
	});

	it('survives an empty box', () => {
		const { width, height } = cropArea(makePart({ box: [0.5, 0.5, 0.5, 0.5] }));
		expect(width).toBeGreaterThan(0);
		expect(height).toBeGreaterThan(0);
	});
});

it('uses the close-up when a part has one', () => {
	const scanPhoto = { blob: new Blob(), width: 4, height: 3 };
	const closeUp = { blob: new Blob(), width: 3, height: 4 };
	expect(photoOf(makePart(), scanPhoto)).toBe(scanPhoto);
	expect(photoOf(makePart({ closeUp }), scanPhoto)).toBe(closeUp);
});

it('knows the shape of a crop in any photo', () => {
	const square = area(0, 0, 0.5, 0.5);
	expect(ratioOf(square, { width: 1600, height: 1200 })).toBeCloseTo(4 / 3);
	expect(ratioOf(square, { width: 1080, height: 1920 })).toBeCloseTo(9 / 16);
});

it('places the photo behind a window, and a part in it', () => {
	const view = area(0.25, 0.5, 0.5, 0.25);
	close(photoSeenThrough(view), area(-0.5, -2, 2, 4));
	close(areaSeenThrough(view, area(0.5, 0.5, 0.25, 0.25)), area(0.5, 0, 0.5, 1));
});

describe('zoomOn', () => {
	const zoom = { ratio: 4 / 3, fill: 0.5, most: 3.2 };
	const wide = { width: 1600, height: 1200 };
	const tall = { width: 1200, height: 1600 };

	/** The view has the window's shape, so nothing looks stretched. */
	const shape = (view: Area, photo: typeof wide) => ratioOf(view, photo);

	it('puts the part in the middle at half the window', () => {
		const view = zoomOn(area(0.4, 0.4, 0.2, 0.1), wide, zoom);
		close(view, area(0.3, 0.25, 0.4, 0.4));
	});

	it('does not zoom in too far on tiny parts', () => {
		expect(zoomOn(area(0.5, 0.5, 0.01, 0.01), wide, zoom).width).toBeCloseTo(1 / 3.2);
	});

	it('shows the whole photo at most, and never looks past an edge that is in view', () => {
		close(zoomOn(area(0, 0, 1, 1), wide, zoom), area(0, 0, 1, 1));
		const corner = zoomOn(area(0.9, 0.9, 0.1, 0.1), wide, zoom);
		expect(corner.left + corner.width).toBeCloseTo(1);
		expect(corner.top + corner.height).toBeCloseTo(1);
	});

	it('handles tall photos: small parts fill the window, tall ones leave bands beside the photo', () => {
		const small = zoomOn(area(0.4, 0.4, 0.1, 0.05), tall, zoom);
		expect(shape(small, tall)).toBeCloseTo(4 / 3);
		expect(small.left).toBeGreaterThanOrEqual(0);
		const whole = zoomOn(area(0, 0, 1, 1), tall, zoom);
		expect(shape(whole, tall)).toBeCloseTo(4 / 3);
		expect(whole.height).toBeCloseTo(1);
		expect(whole.left).toBeCloseTo((1 - whole.width) / 2);
	});
});

it('writes outlines for CSS', () => {
	expect(clipShape(null)).toBeUndefined();
	expect(
		clipShape([
			[0, 0.5],
			[1, 0]
		])
	).toBe('polygon(0% 50%,100% 0%)');
});
