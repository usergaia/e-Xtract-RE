import type { Size } from '#lib/contracts/part.ts';
import type { Area } from './geometry.ts';

export interface PhotoLabel extends Size {
	/** The part this label names, in fractions of the photo. */
	area: Area;
}

export interface LabelPlace {
	left: number;
	top: number;
	/** False when the label would cover another label or another part. */
	shown: boolean;
}

type Rect = Area;

/** Pixels between a part and its label. */
const ABOVE = 7;
const INSIDE = 8;
/** Pixels that stay free between two labels. */
const GAP = 4;
/** Pixels by which two parts may overlap and still count as one inside the other. */
const TOLERANCE = 12;
/** Parts that start further right than this get their label at their right edge. */
const RIGHT_SIDE = 0.66;

const overlap = (a: Rect, b: Rect, gap = 0) =>
	a.left < b.left + b.width + gap &&
	b.left < a.left + a.width + gap &&
	a.top < b.top + b.height + gap &&
	b.top < a.top + a.height + gap;

const contains = (outer: Rect, inner: Rect) =>
	outer.left <= inner.left + TOLERANCE &&
	outer.top <= inner.top + TOLERANCE &&
	outer.left + outer.width >= inner.left + inner.width - TOLERANCE &&
	outer.top + outer.height >= inner.top + inner.height - TOLERANCE;

const inPixels = ({ left, top, width, height }: Area, stage: Size): Rect => ({
	left: left * stage.width,
	top: top * stage.height,
	width: width * stage.width,
	height: height * stage.height
});

/** Above the part, at its left or right edge. Inside it when there is no room above. */
function candidates(part: Rect, label: Size, stage: Size): Rect[] {
	const above = part.top - ABOVE - label.height;
	const fits = above >= 0;
	const top = fits ? above : part.top + INSIDE;
	const inset = fits ? 0 : INSIDE;
	const keepInside = (left: number) => Math.max(0, Math.min(left, stage.width - label.width));
	const lefts = [part.left + inset, part.left + part.width - label.width - inset].map(keepInside);
	if (part.left > stage.width * RIGHT_SIDE) lefts.reverse();
	return lefts.map((left) => ({ left, top, width: label.width, height: label.height }));
}

/**
 * Finds a place for every label so that none covers another. Smaller parts choose first, because they
 * are the hardest to make out. `picked` is the part someone points at: its label always shows.
 */
export function placeLabels(labels: PhotoLabel[], stage: Size, picked = -1): LabelPlace[] {
	const parts = labels.map(({ area }) => inPixels(area, stage));
	const size = ({ width, height }: Rect) => width * height;
	const order = parts
		.map((part, index) => ({ part, index }))
		.sort((a, b) => Number(b.index === picked) - Number(a.index === picked) || size(a.part) - size(b.part));
	const taken: Rect[] = [];
	const places: LabelPlace[] = labels.map(() => ({ left: 0, top: 0, shown: false }));
	for (const { part, index } of order) {
		const label = labels[index];
		if (!label) continue;
		const neighbours = parts.filter((other, i) => i !== index && !contains(other, part));
		const options = candidates(part, label, stage);
		const isFree = (place: Rect) =>
			!taken.some((other) => overlap(place, other, GAP)) &&
			!neighbours.some((other) => overlap(place, other));
		const place = options.find(isFree) ?? (index === picked ? options[0] : undefined);
		if (!place) continue;
		taken.push(place);
		places[index] = { left: place.left, top: place.top, shown: true };
	}
	return places;
}
