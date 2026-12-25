import { describe, expect, it } from 'vitest';
import type { Point } from '#lib/contracts/part.ts';
import { pan, photoSizeOf, reveal, toArea, toPhoto, WHOLE_PHOTO, zoomTo } from './view.ts';

const close = (actual: Point, [x, y]: Point) => {
	expect(actual[0]).toBeCloseTo(x, 9);
	expect(actual[1]).toBeCloseTo(y, 9);
};

describe('view', () => {
	it('keeps the target under the finger while zooming', () => {
		const view = zoomTo(3, [0.4, 0.6], [0.5, 0.5]);
		close(toArea(view, [0.4, 0.6]), [0.5, 0.5]);
		close(toPhoto(view, [0.5, 0.5]), [0.4, 0.6]);
	});

	it('zooms from 1 to 6 and never shows anything beside the photo', () => {
		expect(zoomTo(0.2, [0.9, 0.9])).toEqual(WHOLE_PHOTO);
		expect(zoomTo(99, [0, 1])).toEqual({ zoom: 6, x: 0, y: -5 });
		expect(pan(zoomTo(2, [0.5, 0.5]), [9, -9])).toEqual({ zoom: 2, x: 0, y: -1 });
		expect(pan(WHOLE_PHOTO, [0.3, 0.3])).toEqual(WHOLE_PHOTO);
	});

	it('counts in screen pixels on every shape of photo and at every zoom', () => {
		expect(photoSizeOf(30, WHOLE_PHOTO, { width: 300, height: 600 })).toEqual({ width: 0.1, height: 0.05 });
		expect(photoSizeOf(30, zoomTo(2, [0, 0]), { width: 300, height: 600 })).toEqual({
			width: 0.05,
			height: 0.025
		});
	});

	it('moves just enough to show a box', () => {
		const view = zoomTo(2, [0, 0]); // shows the top left quarter
		expect(reveal(view, [0.1, 0.1, 0.4, 0.4])).toEqual(view);
		const moved = reveal(view, [0.5, 0.1, 0.6, 0.4]);
		close([moved.x, moved.y], [-0.2, 0]);
		const back = reveal(zoomTo(2, [1, 1]), [0.3, 0.6, 0.6, 0.7]);
		close([back.x, back.y], [-0.6, -1]);
	});

	it('shows the start of a box that is too large', () => {
		const view = reveal(zoomTo(4, [1, 1]), [0.2, 0.2, 0.9, 0.9]);
		close(toArea(view, [0.2, 0.2]), [0, 0]);
	});
});
