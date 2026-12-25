import { expect, it } from 'vitest';
import { arrangeRows, EDGE, PICTURE_WIDTH } from './picture-rows.ts';

it('keeps every crop inside the picture and in its own shape', () => {
	const ratios = [0.5, 3.6, 1.5, 1.8, 1, 12, 0.08];
	const { places, height } = arrangeRows(ratios);
	places.forEach((place, index) => {
		expect(place.left).toBeGreaterThanOrEqual(EDGE);
		expect(place.left + place.width).toBeLessThanOrEqual(PICTURE_WIDTH - EDGE + 0.001);
		expect(place.top + place.height).toBeLessThan(height);
		expect(place.width / place.height).toBeCloseTo(ratios[index] ?? 0);
	});
});

it('stands the crops of a row on one line', () => {
	const [first, second] = arrangeRows([0.5, 2]).places;
	expect((first?.top ?? 0) + (first?.height ?? 0)).toBeCloseTo((second?.top ?? 0) + (second?.height ?? 0));
});
