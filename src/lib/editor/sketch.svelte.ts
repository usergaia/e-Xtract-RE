import type { Point, Size } from '#lib/contracts/part.ts';
import {
	boxAround,
	centerOf,
	isTooSmall,
	moveMark,
	placeBox,
	resizeMark,
	traceOutline,
	type Corner,
	type Mark
} from './mark.ts';
import {
	CENTER,
	MAX_ZOOM,
	MIN_ZOOM,
	pan,
	photoSizeOf,
	reveal,
	toPhoto,
	WHOLE_PHOTO,
	zoomTo,
	type View
} from './view.ts';

export type Tool = 'box' | 'freehand' | 'move';

/** Screen pixels, so that drawing feels the same on every photo and at every zoom. */
const SMALLEST_PART = 8;
/** Leaves the four corners far enough apart for a finger. */
const TAPPED_BOX = 88;
const KEYBOARD_STEP = 6;

const ZOOM_STEP = 1.6;
/** Steps don't add up exactly; from here down it is the whole photo again. */
const NEARLY_WHOLE = 1.05;

/** The drawing: which piece of the photo is visible, and where the part is marked. */
export class Sketch {
	tool: Tool = $state('box');
	mark: Mark | null = $state.raw(null);
	view: View = $state.raw(WHOLE_PHOTO);
	/** The freehand line while it is being drawn, in fractions of the photo. */
	line: readonly Point[] = $state.raw([]);
	/** True once the person has changed the place. */
	changed = $state(false);

	constructor(mark: Mark | null) {
		this.mark = mark;
		if (mark?.outline) this.tool = 'freehand';
	}

	get canZoomIn() {
		return this.view.zoom < MAX_ZOOM;
	}

	get canZoomOut() {
		return this.view.zoom > MIN_ZOOM;
	}

	/** Starts over, on another photo. */
	reset() {
		this.look(WHOLE_PHOTO);
		this.setMark(null);
	}

	setMark(mark: Mark | null) {
		this.mark = mark;
		this.changed = true;
	}

	/** Shows another piece of the photo. There is nothing to move when all of it is visible. */
	look(view: View) {
		this.view = view;
		if (!this.canZoomOut && this.tool === 'move') this.tool = 'box';
	}

	/** Brings the marked part, or else what is in the middle now, to the middle. */
	zoomStep(direction: 'in' | 'out') {
		const zoom = direction === 'in' ? this.view.zoom * ZOOM_STEP : this.view.zoom / ZOOM_STEP;
		const level = zoom < NEARLY_WHOLE ? MIN_ZOOM : zoom;
		this.look(zoomTo(level, this.mark ? centerOf(this.mark.box) : toPhoto(this.view, CENTER)));
	}

	placeBoxAt(center: Point, area: Size) {
		this.setMark(placeBox(center, photoSizeOf(TAPPED_BOX, this.view, area)));
	}

	/** Shows what the person is drawing, from the first to the latest point. */
	preview(line: readonly Point[]) {
		this.line = this.tool === 'freehand' ? line : [];
		this.mark = this.tool === 'freehand' ? null : { box: boxAround(line), outline: null };
	}

	/** Keeps what was drawn, or places a box where the person only tapped. */
	finish(line: readonly Point[], area: Size) {
		this.line = [];
		const box = boxAround(line);
		if (isTooSmall(box, photoSizeOf(SMALLEST_PART, this.view, area)))
			this.placeBoxAt(line[0] ?? CENTER, area);
		else this.setMark(this.tool === 'freehand' ? traceOutline(line) : { box, outline: null });
	}

	resize(from: Mark, corner: Corner, by: Point, area: Size) {
		this.setMark(resizeMark(from, corner, by, photoSizeOf(SMALLEST_PART, this.view, area)));
	}

	/** One press of an arrow key: moves the part, or its lower right corner, or the photo with "Move photo". */
	nudge([across, down]: Point, area: Size, resize: boolean) {
		const step = photoSizeOf(KEYBOARD_STEP, this.view, area);
		const by: Point = [across * step.width, down * step.height];
		const { zoom } = this.view;
		if (this.tool === 'move') return this.look(pan(this.view, [-by[0] * zoom, -by[1] * zoom]));
		if (!this.mark) return;
		if (resize) this.resize(this.mark, 'bottom-right', by, area);
		else this.setMark(moveMark(this.mark, by));
		this.look(reveal(this.view, this.mark.box));
	}
}
