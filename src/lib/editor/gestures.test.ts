import { beforeEach, describe, expect, it } from 'vitest';
import type { Point } from '#lib/contracts/part.ts';
import { Gestures } from './gestures.ts';
import type { Corner, Mark } from './mark.ts';
import { Sketch } from './sketch.svelte.ts';

/** A tall phone photo: 400 x 800 pixels on screen. */
const area = { width: 400, height: 800 };
const old: Mark = { box: [0.2, 0.2, 0.4, 0.4], outline: null };

let sketch: Sketch;
let gestures: Gestures;
const open = (mark: Mark | null = null) => {
	sketch = new Sketch(mark);
	gestures = new Gestures(sketch);
};
beforeEach(() => open());

const touch = (at: Point, id = 1) => ({ id, at, area });
function drag(points: Point[], on: Corner | 'mark' | null = null) {
	const [start = [0, 0]] = points;
	gestures.down(touch(start), on);
	for (const point of points) gestures.move(touch(point));
	gestures.up(touch(points.at(-1) ?? start));
}
const box = () => sketch.mark?.box.map((value) => Number(value.toFixed(3)));

describe('one finger', () => {
	it('draws a box in any direction', () => {
		drag([
			[0.5, 0.6],
			[0.2, 0.3]
		]);
		expect(box()).toEqual([0.2, 0.3, 0.5, 0.6]);
		expect(sketch.changed).toBe(true);
	});

	it('places a square where it only taps, square on screen in a tall photo too', () => {
		drag([
			[0.5, 0.5],
			[0.51, 0.505]
		]);
		expect(box()).toEqual([0.39, 0.445, 0.61, 0.555]);
	});

	it('traces a shape with Freehand, and shows the line meanwhile', () => {
		sketch.tool = 'freehand';
		gestures.down(touch([0.2, 0.2]), null);
		for (const point of [
			[0.6, 0.2],
			[0.6, 0.5],
			[0.2, 0.5]
		] as Point[])
			gestures.move(touch(point));
		expect(sketch.line).toHaveLength(4);
		gestures.up(touch([0.2, 0.5]));
		expect(sketch.line).toHaveLength(0);
		expect(box()).toEqual([0.2, 0.2, 0.6, 0.5]);
		expect(sketch.mark?.outline).toHaveLength(4);
	});

	it('moves the mark and pulls its corners', () => {
		open(old);
		drag(
			[
				[0.3, 0.3],
				[0.4, 0.35]
			],
			'mark'
		);
		expect(box()).toEqual([0.3, 0.25, 0.5, 0.45]);
		drag(
			[
				[0.5, 0.45],
				[0.7, 0.6]
			],
			'bottom-right'
		);
		expect(box()).toEqual([0.3, 0.25, 0.7, 0.6]);
	});

	it('moves the photo with "Move photo", and leaves the mark alone', () => {
		open(old);
		sketch.zoomStep('in');
		sketch.tool = 'move';
		const { x } = sketch.view;
		drag(
			[
				[0.5, 0.5],
				[0.4, 0.5]
			],
			'mark'
		);
		expect(sketch.view.x).toBeCloseTo(x - 0.1);
		expect(sketch.mark).toBe(old);
		expect(sketch.changed).toBe(false);
	});

	it('draws where the photo is, also when zoomed in', () => {
		sketch.look({ zoom: 2, x: -1, y: -1 }); // the lower right quarter
		drag([
			[0, 0],
			[0.5, 0.5]
		]);
		expect(box()).toEqual([0.5, 0.5, 0.75, 0.75]);
	});

	it('changes nothing when the browser takes over', () => {
		open(old);
		gestures.down(touch([0.6, 0.6]), null);
		gestures.move(touch([0.9, 0.9]));
		gestures.cancel(touch([0.9, 0.9]));
		expect(sketch.mark).toBe(old);
		expect(sketch.changed).toBe(false);
	});
});

describe('two fingers', () => {
	it('zoom, keep the photo under them, and undo what the first one began to draw', () => {
		open(old);
		gestures.down(touch([0.45, 0.5]), null);
		gestures.move(touch([0.4, 0.45]));
		gestures.down(touch([0.6, 0.45], 2), null);
		expect(sketch.mark).toBe(old);
		gestures.move(touch([0.3, 0.45]));
		gestures.move(touch([0.7, 0.45], 2));
		expect(sketch.view.zoom).toBeCloseTo(2);
		expect((0.5 - sketch.view.x) / 2).toBeCloseTo(0.5);
		gestures.up(touch([0.7, 0.45], 2));
		gestures.move(touch([0.1, 0.1]));
		gestures.up(touch([0.1, 0.1]));
		expect(sketch.mark).toBe(old);
		expect(sketch.changed).toBe(false);
	});

	it('leave the next finger free to draw', () => {
		gestures.down(touch([0.4, 0.5]), null);
		gestures.down(touch([0.6, 0.5], 2), null);
		gestures.up(touch([0.4, 0.5]));
		gestures.up(touch([0.6, 0.5], 2));
		drag([
			[0.1, 0.1],
			[0.3, 0.3]
		]);
		expect(box()).toEqual([0.1, 0.1, 0.3, 0.3]);
	});
});

describe('wheel', () => {
	it('zooms towards the pointer with Ctrl, one notch at a time', () => {
		const at: Point = [0.25, 0.75];
		expect(gestures.wheel([0, -100], { at, area }, true)).toBe(true);
		expect(sketch.view.zoom).toBeGreaterThan(1.2);
		expect(sketch.view.zoom).toBeLessThan(2);
		expect((0.25 - sketch.view.x) / sketch.view.zoom).toBeCloseTo(0.25);
	});

	it('moves the photo when zoomed in, and otherwise leaves the wheel to the page', () => {
		const at: Point = [0.5, 0.5];
		expect(gestures.wheel([0, 100], { at, area }, false)).toBe(false);
		sketch.look({ zoom: 2, x: 0, y: 0 });
		expect(gestures.wheel([0, 80], { at, area }, false)).toBe(true);
		expect(sketch.view.y).toBeCloseTo(-0.1);
	});
});

describe('keyboard and buttons', () => {
	it('arrow keys move by the same distance on screen in both directions', () => {
		open(old);
		sketch.nudge([1, 0], area, false);
		sketch.nudge([0, 1], area, false);
		expect(box()).toEqual([0.215, 0.208, 0.415, 0.408]);
	});

	it('with Shift they resize, and stop before the part disappears', () => {
		open(old);
		sketch.nudge([1, 0], area, true);
		expect(box()).toEqual([0.2, 0.2, 0.415, 0.4]);
		for (let press = 0; press < 99; press++) sketch.nudge([-1, 0], area, true);
		expect(box()).toEqual([0.2, 0.2, 0.22, 0.4]);
	});

	it('keep the part in view when zoomed in', () => {
		open({ box: [0, 0, 0.1, 0.1], outline: null });
		sketch.look({ zoom: 4, x: 0, y: 0 });
		for (let press = 0; press < 99; press++) sketch.nudge([1, 0], area, false);
		const right = (sketch.mark?.box[2] ?? 0) * 4 + sketch.view.x;
		expect(right).toBeLessThanOrEqual(1.000001);
		expect(sketch.view.x).toBeLessThan(0);
	});

	it('zoom in on the part, and back to the whole photo', () => {
		open({ box: [0.7, 0.7, 0.8, 0.8], outline: null });
		sketch.zoomStep('in');
		sketch.tool = 'move';
		expect(sketch.view).toMatchObject({ zoom: 1.6 });
		expect(0.75 * 1.6 + sketch.view.x).toBeGreaterThan(0);
		sketch.zoomStep('in');
		for (let step = 0; step < 2; step++) sketch.zoomStep('out');
		expect(sketch.view).toEqual({ zoom: 1, x: 0, y: 0 });
		expect(sketch.tool).toBe('box');
	});
});
