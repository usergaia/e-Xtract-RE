import type { Point, Size } from '#lib/contracts/part.ts';
import { clamp } from '#lib/photo/fractions.ts';
import { moveMark, type Corner, type Mark } from './mark.ts';
import type { Sketch } from './sketch.svelte.ts';
import { pan, toPhoto, zoomTo } from './view.ts';

/** Screen pixels a finger may slip and still count as a tap. */
const TAP_SLIP = 8;
/** One notch of a mouse wheel reports about 100, a pinch on a touchpad 1 to 10. */
const WHEEL_ZOOM_SPEED = 0.01;
const FASTEST_WHEEL = 40;

/** A finger or the mouse. `at` is a fraction of the drawing area, `area` its size on screen. */
export interface Touch {
	id: number;
	at: Point;
	area: Size;
}

type Gesture =
	| { kind: 'draw'; start: Point; line: Point[]; moved: boolean }
	| { kind: 'move'; start: Point; mark: Mark }
	| { kind: 'resize'; start: Point; mark: Mark; corner: Corner }
	| { kind: 'pan'; last: Point }
	| { kind: 'pinch'; distance: number; zoom: number; target: Point };

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const distance = (a: Point, b: Point, area: Size) =>
	Math.hypot((a[0] - b[0]) * area.width, (a[1] - b[1]) * area.height);

/** Turns fingers and mouse into changes of the sketch: one draws, moves or resizes, two zoom. */
export class Gestures {
	#sketch: Sketch;
	#fingers = new Map<number, Point>();
	#gesture: Gesture | null = null;
	#before: Pick<Sketch, 'mark' | 'changed'> = { mark: null, changed: false };

	constructor(sketch: Sketch) {
		this.#sketch = sketch;
	}

	/** `on` is what was touched: a corner of the mark, the mark itself, or null for the photo. */
	down({ id, at, area }: Touch, on: Corner | 'mark' | null) {
		this.#fingers.set(id, at);
		if (this.#fingers.size === 1) {
			this.#before = { mark: this.#sketch.mark, changed: this.#sketch.changed };
			this.#gesture = this.#start(at, on);
		} else if (this.#fingers.size === 2) {
			this.#undo();
			this.#gesture = this.#startPinch(area);
		}
	}

	move({ id, at, area }: Touch) {
		if (!this.#fingers.has(id)) return;
		this.#fingers.set(id, at);
		const gesture = this.#gesture;
		const sketch = this.#sketch;
		const point = toPhoto(sketch.view, at);
		switch (gesture?.kind) {
			case 'draw':
				return this.#draw(gesture, at, area);
			case 'move':
				return sketch.setMark(moveMark(gesture.mark, minus(point, gesture.start)));
			case 'resize':
				return sketch.resize(gesture.mark, gesture.corner, minus(point, gesture.start), area);
			case 'pan':
				sketch.look(pan(sketch.view, minus(at, gesture.last)));
				gesture.last = at;
				return;
			case 'pinch':
				return this.#pinch(gesture, area);
		}
	}

	up({ id, area }: Touch) {
		if (!this.#fingers.delete(id)) return;
		if (this.#gesture?.kind === 'draw') this.#sketch.finish(this.#gesture.line, area);
		this.#endGesture();
	}

	/** The browser took over, for example for a system gesture. */
	cancel({ id }: Touch) {
		if (!this.#fingers.delete(id)) return;
		this.#undo();
		this.#endGesture();
	}

	/** Zooms with Ctrl (also a pinch on a touchpad), else moves the photo. False when nothing changed. */
	wheel(delta: Point, { at, area }: Omit<Touch, 'id'>, zoom: boolean): boolean {
		const { view } = this.#sketch;
		const speed = clamp(delta[1], -FASTEST_WHEEL, FASTEST_WHEEL) * WHEEL_ZOOM_SPEED;
		const next = zoom
			? zoomTo(view.zoom * Math.exp(-speed), toPhoto(view, at), at)
			: pan(view, [-delta[0] / area.width, -delta[1] / area.height]);
		if (next.zoom === view.zoom && next.x === view.x && next.y === view.y) return false;
		this.#sketch.look(next);
		return true;
	}

	#start(at: Point, on: Corner | 'mark' | null): Gesture {
		const { tool, mark, view } = this.#sketch;
		if (tool === 'move') return { kind: 'pan', last: at };
		const start = toPhoto(view, at);
		if (!mark || !on) return { kind: 'draw', start: at, line: [start], moved: false };
		return on === 'mark' ? { kind: 'move', start, mark } : { kind: 'resize', start, mark, corner: on };
	}

	#draw(gesture: Extract<Gesture, { kind: 'draw' }>, at: Point, area: Size) {
		gesture.moved ||= distance(gesture.start, at, area) > TAP_SLIP;
		if (!gesture.moved) return;
		const point = toPhoto(this.#sketch.view, at);
		const [first = point] = gesture.line;
		gesture.line = this.#sketch.tool === 'freehand' ? [...gesture.line, point] : [first, point];
		this.#sketch.preview(gesture.line);
	}

	#startPinch(area: Size): Gesture {
		const [a, b] = this.#twoFingers();
		const { view } = this.#sketch;
		return {
			kind: 'pinch',
			distance: distance(a, b, area),
			zoom: view.zoom,
			target: toPhoto(view, middle(a, b))
		};
	}

	#pinch(gesture: Extract<Gesture, { kind: 'pinch' }>, area: Size) {
		if (this.#fingers.size < 2) return;
		const [a, b] = this.#twoFingers();
		const spread = distance(a, b, area) / Math.max(1, gesture.distance);
		this.#sketch.look(zoomTo(gesture.zoom * spread, gesture.target, middle(a, b)));
	}

	#twoFingers(): [Point, Point] {
		const [a, b] = this.#fingers.values();
		return [a ?? [0, 0], b ?? [0, 0]];
	}

	#undo() {
		if (this.#gesture?.kind === 'pinch') return;
		Object.assign(this.#sketch, this.#before, { line: [] });
	}

	/** After a pinch, the finger that is still down does nothing. */
	#endGesture() {
		if (this.#fingers.size === 0 || this.#gesture?.kind !== 'pinch') this.#gesture = null;
	}
}
