import type { Box, Point, Size } from '#lib/contracts/part.ts';

/** Where a part is. Boxes and points are fractions of the photo, an outline is in fractions of its box. */
export interface Mark {
	box: Box;
	/** null for a plain box. */
	outline: Point[] | null;
}

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export const CORNERS: Corner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/** Enough points for any shape a finger can draw, and few enough to store and draw quickly. */
const MAX_OUTLINE_POINTS = 70;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function boxAround(points: readonly Point[]): Box {
	const across = points.map(([x]) => x);
	const down = points.map(([, y]) => y);
	return [Math.min(...across), Math.min(...down), Math.max(...across), Math.max(...down)];
}

export const centerOf = ([left, top, right, bottom]: Box): Point => [(left + right) / 2, (top + bottom) / 2];

/** True when the box is smaller than `least` in one direction: a tap or a slip, not a part. */
export const isTooSmall = ([left, top, right, bottom]: Box, least: Size) =>
	right - left < least.width || bottom - top < least.height;

/** A box of this size with `center` in its middle, moved inwards where it would leave the photo. */
export function placeBox(center: Point, size: Size): Mark {
	const width = Math.min(1, size.width);
	const height = Math.min(1, size.height);
	const left = clamp(center[0] - width / 2, 0, 1 - width);
	const top = clamp(center[1] - height / 2, 0, 1 - height);
	return { box: [left, top, left + width, top + height], outline: null };
}

/** Closes a freehand line into a shape. */
export function traceOutline(line: readonly Point[]): Mark {
	const box = boxAround(line);
	const [left, top, right, bottom] = box;
	const every = Math.ceil(line.length / MAX_OUTLINE_POINTS);
	const outline = line
		.filter((_, index) => index % every === 0)
		.map(([x, y]): Point => [(x - left) / (right - left), (y - top) / (bottom - top)]);
	return { box, outline };
}

/** Moves a mark, and stops at the edges of the photo. */
export function moveMark({ box, outline }: Mark, [byX, byY]: Point): Mark {
	const [left, top, right, bottom] = box;
	const x = clamp(byX, -left, 1 - right);
	const y = clamp(byY, -top, 1 - bottom);
	return { box: [left + x, top + y, right + x, bottom + y], outline };
}

/** Moves one edge towards or away from the opposite one, which stays. Never shrinks below `least`. */
function moveEdge(edge: number, opposite: number, by: number, least: number) {
	const smallest = Math.min(least, Math.abs(opposite - edge)); // a mark that is smaller already doesn't jump
	return edge < opposite
		? clamp(edge + by, 0, opposite - smallest)
		: clamp(edge + by, opposite + smallest, 1);
}

/** Pulls one corner; the opposite one stays. An outline stretches along. */
export function resizeMark({ box, outline }: Mark, corner: Corner, [byX, byY]: Point, least: Size): Mark {
	let [left, top, right, bottom] = box;
	if (corner.endsWith('left')) left = moveEdge(left, right, byX, least.width);
	else right = moveEdge(right, left, byX, least.width);
	if (corner.startsWith('top')) top = moveEdge(top, bottom, byY, least.height);
	else bottom = moveEdge(bottom, top, byY, least.height);
	return { box: [left, top, right, bottom], outline };
}
