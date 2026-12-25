import { describe, expect, it } from 'vitest';
import type { Box, Point } from '#lib/contracts/part.ts';
import { boxAround, isTooSmall, moveMark, placeBox, resizeMark, traceOutline, type Mark } from './mark.ts';

const mark = (...box: [number, number, number, number]): Mark => ({ box, outline: null });
const close = (actual: Box | undefined, expected: number[]) =>
	expected.forEach((value, index) => expect(actual?.[index]).toBeCloseTo(value, 9));
const least = { width: 0.02, height: 0.04 };

describe('placeBox', () => {
	it('puts the box around the point', () => {
		close(placeBox([0.5, 0.5], { width: 0.2, height: 0.4 }).box, [0.4, 0.3, 0.6, 0.7]);
	});

	it('stays inside the photo, whatever the size', () => {
		close(placeBox([0, 1], { width: 0.2, height: 0.4 }).box, [0, 0.6, 0.2, 1]);
		close(placeBox([0.5, 0.5], { width: 3, height: 0.4 }).box, [0, 0.3, 1, 0.7]);
	});
});

describe('traceOutline', () => {
	const diamond: Point[] = [
		[0.2, 0.3],
		[0.3, 0.1],
		[0.4, 0.3],
		[0.3, 0.5]
	];

	it('gives the box around the line, and the line as fractions of it', () => {
		const { box, outline } = traceOutline(diamond);
		expect(box).toEqual([0.2, 0.1, 0.4, 0.5]);
		[
			[0, 0.5],
			[0.5, 0],
			[1, 0.5],
			[0.5, 1]
		].forEach(([x = NaN, y = NaN], index) => {
			expect(outline?.[index]?.[0]).toBeCloseTo(x);
			expect(outline?.[index]?.[1]).toBeCloseTo(y);
		});
	});

	it('keeps a long line short, and inside its box', () => {
		const circle = Array.from({ length: 999 }, (_, index): Point => {
			const angle = (index / 999) * 2 * Math.PI;
			return [0.5 + Math.cos(angle) / 4, 0.5 + Math.sin(angle) / 4];
		});
		const { outline } = traceOutline(circle);
		expect(outline?.length).toBeGreaterThan(50);
		expect(outline?.length).toBeLessThanOrEqual(70);
		expect(outline?.flat().every((value) => value >= 0 && value <= 1)).toBe(true);
	});
});

describe('moveMark', () => {
	it('moves the box, keeps its size and its outline', () => {
		const outline: Point[] = [[0, 0]];
		const moved = moveMark({ box: [0.1, 0.2, 0.3, 0.4], outline }, [0.5, -0.1]);
		close(moved.box, [0.6, 0.1, 0.8, 0.3]);
		expect(moved.outline).toBe(outline);
	});

	it('stops at the edges of the photo', () => {
		close(moveMark(mark(0.1, 0.2, 0.3, 0.4), [5, -5]).box, [0.8, 0, 1, 0.2]);
	});
});

describe('resizeMark', () => {
	const box = mark(0.2, 0.2, 0.6, 0.6);

	it.each([
		['top-left', [0.3, 0.1, 0.6, 0.6]],
		['top-right', [0.2, 0.1, 0.7, 0.6]],
		['bottom-left', [0.3, 0.2, 0.6, 0.5]],
		['bottom-right', [0.2, 0.2, 0.7, 0.5]]
	] as const)('pulls the %s corner and leaves the opposite one', (corner, expected) => {
		close(resizeMark(box, corner, [0.1, -0.1], least).box, [...expected]);
	});

	it('stops at the smallest size and at the edges of the photo', () => {
		close(resizeMark(box, 'top-left', [5, 5], least).box, [0.58, 0.56, 0.6, 0.6]);
		close(resizeMark(box, 'bottom-right', [5, 5], least).box, [0.2, 0.2, 1, 1]);
	});

	it('doesn’t make a part jump that was marked smaller while zoomed in', () => {
		close(resizeMark(mark(0.5, 0.5, 0.51, 0.51), 'bottom-right', [0, 0], least).box, [0.5, 0.5, 0.51, 0.51]);
	});
});

it('isTooSmall looks at both directions', () => {
	expect(isTooSmall([0, 0, 0.03, 0.05], least)).toBe(false);
	expect(isTooSmall([0, 0, 0.01, 0.5], least)).toBe(true);
	expect(isTooSmall([0, 0, 0.5, 0.01], least)).toBe(true);
});

it('boxAround covers all points', () => {
	const points: Point[] = [
		[0.4, 0.1],
		[0.2, 0.3]
	];
	expect(boxAround(points)).toEqual([0.2, 0.1, 0.4, 0.3]);
});
