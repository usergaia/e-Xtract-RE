import { describe, expect, it } from 'vitest';
import { placeLabels, type LabelPlace, type PhotoLabel } from './label-places.ts';

const stage = { width: 400, height: 300 };
const label = (left: number, top: number, width: number, height: number, labelWidth = 80): PhotoLabel => ({
	area: { left, top, width, height },
	width: labelWidth,
	height: 28
});
const at = (places: LabelPlace[], index: number) => places[index] as LabelPlace;

function overlapping(labels: PhotoLabel[], places: LabelPlace[]) {
	const shown = labels.flatMap(({ width, height }, i) =>
		at(places, i).shown ? [{ width, height, ...at(places, i) }] : []
	);
	return shown.some((a, i) =>
		shown.some(
			(b, j) =>
				j > i &&
				a.left < b.left + b.width &&
				b.left < a.left + a.width &&
				a.top < b.top + b.height &&
				b.top < a.top + a.height
		)
	);
}

describe('placeLabels', () => {
	it('puts a label above its part, at the left edge', () => {
		expect(placeLabels([label(0.25, 0.5, 0.25, 0.25)], stage)).toEqual([
			{ left: 100, top: 115, shown: true }
		]);
	});

	it('uses the right edge for parts on the right, and stays in the photo', () => {
		const place = at(placeLabels([label(0.8, 0.5, 0.2, 0.2)], stage), 0);
		expect(place.left + 80).toBeCloseTo(400);
	});

	it('goes inside the part when there is no room above', () => {
		expect(at(placeLabels([label(0.1, 0, 0.5, 0.5)], stage), 0)).toEqual({ left: 48, top: 8, shown: true });
	});

	it('lets the smaller part keep its label when two would collide', () => {
		const labels = [label(0.3, 0.5, 0.5, 0.4, 200), label(0.3, 0.48, 0.1, 0.1)];
		const places = placeLabels(labels, stage);
		expect(at(places, 1).shown).toBe(true);
		expect(overlapping(labels, places)).toBe(false);
	});

	it('does not cover another part, except one that holds this part', () => {
		const below = label(0.3, 0.5, 0.2, 0.2);
		const above = label(0.25, 0.2, 0.4, 0.28, 60);
		const board = label(0, 0, 1, 1);
		expect(at(placeLabels([below, above], stage), 0).shown).toBe(false);
		expect(at(placeLabels([below, board], stage), 0).shown).toBe(true);
	});

	it('always shows the label of the part someone points at, and still avoids overlaps', () => {
		const labels = [label(0.3, 0.5, 0.2, 0.2), label(0.25, 0.2, 0.4, 0.28, 60), label(0.3, 0.52, 0.1, 0.1)];
		const places = placeLabels(labels, stage, 0);
		expect(at(places, 0).shown).toBe(true);
		expect(overlapping(labels, places)).toBe(false);
	});

	it('never overlaps, whatever the parts', () => {
		const labels = Array.from({ length: 40 }, (_, i) =>
			label((i * 0.137) % 0.9, (i * 0.291) % 0.9, 0.05 + ((i * 0.07) % 0.3), 0.05 + ((i * 0.11) % 0.3))
		);
		const places = placeLabels(labels, stage);
		expect(places.some(({ shown }) => shown)).toBe(true);
		expect(overlapping(labels, places)).toBe(false);
	});
});
