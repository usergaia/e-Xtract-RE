import type { Box, Point, Size } from '#lib/contracts/part.ts';
import { clamp } from './mark.ts';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 6;

/**
 * Which piece of the photo is visible. `x` and `y` say where the photo's top left corner lies, as fractions
 * of the drawing area: 0 or less, because the photo always fills the area.
 */
export interface View {
	zoom: number;
	x: number;
	y: number;
}

const PERCENT = 100;
export const toPercent = (fraction: number) => `${fraction * PERCENT}%`;

export const WHOLE_PHOTO: View = { zoom: MIN_ZOOM, x: 0, y: 0 };
/** The middle of the drawing area. */
export const CENTER: Point = [1 / 2, 1 / 2];

const place = (zoom: number, x: number, y: number): View => ({
	zoom,
	x: clamp(x, 1 - zoom, 0),
	y: clamp(y, 1 - zoom, 0)
});

/** From a place in the drawing area to the place in the photo it shows. */
export const toPhoto = ({ zoom, x, y }: View, at: Point): Point => [
	clamp((at[0] - x) / zoom, 0, 1),
	clamp((at[1] - y) / zoom, 0, 1)
];

export const toArea = ({ zoom, x, y }: View, at: Point): Point => [at[0] * zoom + x, at[1] * zoom + y];

/** How much of the photo a square of this many screen pixels covers: less when zoomed in. */
export const photoSizeOf = (pixels: number, { zoom }: View, area: Size): Size => ({
	width: pixels / (area.width * zoom),
	height: pixels / (area.height * zoom)
});

/** Zooms so that `target`, a place in the photo, appears at `at` in the drawing area. */
export function zoomTo(zoom: number, target: Point, at: Point = CENTER): View {
	const level = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
	return place(level, at[0] - target[0] * level, at[1] - target[1] * level);
}

export const pan = ({ zoom, x, y }: View, [byX, byY]: Point): View => place(zoom, x + byX, y + byY);

/** How far one direction has to move so that start..end is inside 0..1. The start wins if it is too long. */
const shiftInside = (start: number, end: number) =>
	start < 0 ? -start : Math.max(-start, Math.min(0, 1 - end));

/** Moves the view just enough to show the box. */
export function reveal(view: View, [left, top, right, bottom]: Box): View {
	const [startX, startY] = toArea(view, [left, top]);
	const [endX, endY] = toArea(view, [right, bottom]);
	return pan(view, [shiftInside(startX, endX), shiftInside(startY, endY)]);
}
