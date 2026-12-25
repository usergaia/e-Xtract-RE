import type { Box, Part, Photo, Point, Size } from '#lib/contracts/part.ts';

/** A rectangle in fractions of the photo (or of whatever it is drawn on). */
export interface Area {
	left: number;
	top: number;
	width: number;
	height: number;
}

/** The scanner's boxes sit tight around a part; a little air makes the crop easier to recognise. */
const CROP_MARGIN = 0.03;
/** Keeps crops of a wrongly drawn, empty box from having no size at all. */
const SMALLEST_SIDE = 0.002;
const PERCENT = 100;

const limit = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value));

export const photoOf = (part: Part, scanPhoto: Photo): Photo => part.closeUp ?? scanPhoto;

/** What to cut out of the photo. A box or shape the person drew is shown exactly as drawn. */
export function cropArea({ box, drawnByHand, outline }: Pick<Part, 'box' | 'drawnByHand' | 'outline'>): Area {
	const margin = drawnByHand || outline ? 0 : CROP_MARGIN;
	const [left, top, right, bottom] = withMargin(box, margin);
	return {
		left,
		top,
		width: Math.max(SMALLEST_SIDE, right - left),
		height: Math.max(SMALLEST_SIDE, bottom - top)
	};
}

function withMargin([left, top, right, bottom]: Box, margin: number): Box {
	const x = (right - left) * margin;
	const y = (bottom - top) * margin;
	return [Math.max(0, left - x), Math.max(0, top - y), Math.min(1, right + x), Math.min(1, bottom + y)];
}

/** Width divided by height, as seen on screen. */
export const ratioOf = (area: Area, photo: Size) => (area.width * photo.width) / (area.height * photo.height);

/** CSS that puts something at this area of its parent. */
export const placeAt = ({ left, top, width, height }: Area) =>
	`left:${left * PERCENT}%;top:${top * PERCENT}%;width:${width * PERCENT}%;height:${height * PERCENT}%`;

/** Where the whole photo goes, seen from a window that shows only `view` of it. */
export const photoSeenThrough = (view: Area): Area => ({
	left: -view.left / view.width,
	top: -view.top / view.height,
	width: 1 / view.width,
	height: 1 / view.height
});

/** The same area, in fractions of the window. */
export const areaSeenThrough = (view: Area, area: Area): Area => ({
	left: (area.left - view.left) / view.width,
	top: (area.top - view.top) / view.height,
	width: area.width / view.width,
	height: area.height / view.height
});

interface Zoom {
	/** Width divided by height of the window. */
	ratio: number;
	/** How much of the window the part fills, 0 to 1. */
	fill: number;
	/** Small parts in soft photos look worse, not better, beyond this. */
	most: number;
}

/**
 * The piece of the photo to show in a window, with the part in the middle. Works for any photo shape:
 * a part too tall or wide for the window leaves empty bands beside the photo.
 */
export function zoomOn(part: Area, photo: Size, { ratio, fill, most }: Zoom): Area {
	const partWidth = part.width * photo.width;
	const partHeight = part.height * photo.height;
	const fillingWindow = Math.min(photo.width, photo.height * ratio);
	const wholePhoto = Math.max(photo.width, photo.height * ratio);
	const wanted = Math.max(partWidth, partHeight * ratio) / fill;
	const viewWidth = limit(wanted, fillingWindow / most, wholePhoto);
	const width = viewWidth / photo.width;
	const height = viewWidth / ratio / photo.height;
	return {
		left: centred(part.left + part.width / 2, width),
		top: centred(part.top + part.height / 2, height),
		width,
		height
	};
}

/** Start of a stretch of this length around the centre, kept inside 0 to 1 when it fits. */
const centred = (centre: number, length: number) =>
	length >= 1 ? (1 - length) / 2 : limit(centre - length / 2, 0, 1 - length);

/** An outline's points, for `clip-path: polygon(…)`. */
export const clipShape = (outline: Point[] | null) =>
	outline ? `polygon(${outline.map(([x, y]) => `${x * PERCENT}% ${y * PERCENT}%`).join()})` : undefined;

/** An outline's points, for an SVG with a viewBox of 1 x 1. */
export const svgPoints = (outline: Point[]) => outline.map((point) => point.join()).join(' ');
