/** Where each crop goes in the saved image, in pixels. */
export interface Placed {
	left: number;
	top: number;
	width: number;
	height: number;
}

export const PICTURE_WIDTH = 1200;
export const EDGE = 70;
const HEADER = 170;
const FOOTER = 30;
/** Space for the name under each crop. */
const NAME = 90;
const BETWEEN = 50;
/** Room for a name, also under a narrow crop. */
const NARROWEST = 190;
/** All crops get about the same area, so a long battery doesn't dwarf the rest. */
const CROP_AREA = 62_000;
const TALLEST = 360;

const sizeFor = (ratio: number) => {
	const width = Math.min(Math.sqrt(CROP_AREA * ratio), TALLEST * ratio, PICTURE_WIDTH - 2 * EDGE);
	return { width, height: width / ratio };
};

/** Lines up crops in rows, standing on a common ground line. `ratios` are width divided by height. */
export function arrangeRows(ratios: number[]): { places: Placed[]; height: number } {
	const places: Placed[] = [];
	let row: Placed[] = [];
	let left = EDGE;
	let top = HEADER;
	const closeRow = () => {
		const tallest = Math.max(0, ...row.map(({ height }) => height));
		for (const crop of row) crop.top = top + tallest - crop.height;
		top += tallest + NAME;
		left = EDGE;
		row = [];
	};
	for (const ratio of ratios) {
		const { width, height } = sizeFor(ratio);
		const space = Math.max(width, NARROWEST);
		if (left + space > PICTURE_WIDTH - EDGE && row.length) closeRow();
		const place = { left, top, width, height };
		row.push(place);
		places.push(place);
		left += space + BETWEEN;
	}
	closeRow();
	return { places, height: top + FOOTER };
}
