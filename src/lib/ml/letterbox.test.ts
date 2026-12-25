import { describe, expect, it } from 'vitest';
import { INPUT_SIZE, placePhoto, toModelInput } from './letterbox.ts';

describe('placePhoto', () => {
	it('centres a wide photo between borders above and below', () => {
		expect(placePhoto({ width: 1600, height: 1200 })).toEqual({
			left: 0,
			top: 160,
			width: 1280,
			height: 960
		});
	});

	it('centres a tall photo between borders left and right', () => {
		expect(placePhoto({ width: 922, height: 2048 })).toEqual({ left: 352, top: 0, width: 576, height: 1280 });
	});

	it('enlarges small photos and leaves no border around square ones', () => {
		expect(placePhoto({ width: 300, height: 300 })).toEqual({
			left: 0,
			top: 0,
			width: INPUT_SIZE,
			height: INPUT_SIZE
		});
	});

	it('keeps at least one pixel of a very narrow photo', () => {
		expect(placePhoto({ width: 1, height: 9000 }).width).toBe(1);
	});
});

describe('toModelInput', () => {
	it('sorts pixels by colour, scales them to 0..1 and drops alpha', () => {
		const pixels = new Uint8ClampedArray([255, 0, 51, 255, 0, 102, 255, 255]);
		const expected = [1, 0, 0, 0.4, 0.2, 1];
		toModelInput(pixels).forEach((value, index) => expect(value).toBeCloseTo(expected[index] ?? -1, 6));
	});
});
