<script lang="ts">
	import type { Photo, Point } from '#lib/contracts/part.ts';
	import { text } from '#lib/text.ts';
	import { Gestures, type Touch } from './gestures.ts';
	import type { Corner } from './mark.ts';
	import DrawingTools from './DrawingTools.svelte';
	import MarkOverlay from './MarkOverlay.svelte';
	import { toPercent } from '#lib/photo/fractions.ts';
	import { showPhoto } from '#lib/photo/photo-urls.ts';
	import type { Sketch } from './sketch.svelte.ts';
	import { CENTER, toPhoto } from './view.ts';

	let { sketch, photo }: { sketch: Sketch; photo: Photo } = $props();

	let element: HTMLElement;
	const gestures = $derived(new Gestures(sketch));

	const ARROWS: Partial<Record<string, Point>> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, -1],
		ArrowDown: [0, 1]
	};

	export const focus = () => element.focus();

	function locate({ clientX, clientY }: MouseEvent): Omit<Touch, 'id'> {
		const area = element.getBoundingClientRect();
		return { at: [(clientX - area.left) / area.width, (clientY - area.top) / area.height], area };
	}
	const touch = (event: PointerEvent): Touch => ({ id: event.pointerId, ...locate(event) });

	function press(event: PointerEvent) {
		if (event.button !== 0) return;
		event.preventDefault();
		element.focus({ preventScroll: true });
		element.setPointerCapture(event.pointerId);
		const target = (event.target as Element).closest<HTMLElement>('[data-on]');
		gestures.down(touch(event), (target?.dataset.on as Corner | 'mark' | undefined) ?? null);
	}

	function turnWheel(event: WheelEvent) {
		const changed = gestures.wheel([event.deltaX, event.deltaY], locate(event), event.ctrlKey);
		// Otherwise the page scrolls. Ctrl would zoom the whole page, which nobody wants from here.
		if (changed || event.ctrlKey) event.preventDefault();
	}

	function pressKey(event: KeyboardEvent) {
		const area = element.getBoundingClientRect();
		const arrow = ARROWS[event.key];
		if (arrow && !event.altKey && !event.ctrlKey && !event.metaKey) sketch.nudge(arrow, area, event.shiftKey);
		else if (event.key === 'Enter' && !sketch.mark) sketch.placeBoxAt(toPhoto(sketch.view, CENTER), area);
		else if (event.key === 'Delete' || event.key === 'Backspace') sketch.setMark(null);
		else return;
		event.preventDefault();
	}
</script>

<div class="drawing" style:--shape={photo.width / photo.height}>
	<!--
		"application" makes screen readers pass the arrow keys on. Svelte doesn't count it as interactive, but
		this area is: it has a name, takes focus and does everything by keyboard.
	-->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		bind:this={element}
		class={['area', { movable: sketch.tool === 'move' }]}
		role="application"
		aria-label={text.editor.drawingArea}
		tabindex="0"
		onpointerdown={press}
		onpointermove={(event) => gestures.move(touch(event))}
		onpointerup={(event) => gestures.up(touch(event))}
		onpointercancel={(event) => gestures.cancel(touch(event))}
		onwheel={turnWheel}
		onkeydown={pressKey}
	>
		<img
			{@attach showPhoto(photo.blob)}
			alt=""
			draggable="false"
			style:transform="translate({toPercent(sketch.view.x)}, {toPercent(sketch.view.y)}) scale({sketch.view
				.zoom})"
		/>
		<MarkOverlay {sketch} />
	</div>
	<DrawingTools {sketch} />
</div>

<style>
	.drawing {
		/* Tall photos leave room for the tools, and on phones for a finger to scroll the page. */
		--photo-width: min(100%, max(300px, 65svh) * var(--shape));
		/* At least as wide as the tools, which then stay in one row. */
		width: max(var(--photo-width), min(100%, 400px));
		margin-inline: auto;
		display: grid;
		gap: 16px;
	}
	.area {
		position: relative;
		width: var(--photo-width);
		margin-inline: auto;
		aspect-ratio: var(--shape);
		border-radius: var(--radius-large);
		overflow: hidden;
		background: var(--dark);
		cursor: crosshair;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}
	.movable {
		cursor: grab;
	}
	img {
		width: 100%;
		height: 100%;
		transform-origin: 0 0;
	}
</style>
