<script lang="ts">
	import { svgPoints, toPercent } from '#lib/photo/fractions.ts';
	import { CORNERS } from './mark.ts';
	import type { Sketch } from './sketch.svelte.ts';
	import { toArea } from './view.ts';

	/** The marked part: everything around it goes dark, and it can be pulled at its corners. */
	let { sketch }: { sketch: Sketch } = $props();

	const mark = $derived(sketch.mark);
	const [left, top] = $derived(toArea(sketch.view, [mark?.box[0] ?? 0, mark?.box[1] ?? 0]));
	const [right, bottom] = $derived(toArea(sketch.view, [mark?.box[2] ?? 0, mark?.box[3] ?? 0]));
	const line = $derived(svgPoints(sketch.line.map((point) => toArea(sketch.view, point))));
</script>

{#if mark}
	<div
		class={['mark', { freehand: mark.outline, fixed: sketch.tool === 'move' }]}
		data-on="mark"
		style:left={toPercent(left)}
		style:top={toPercent(top)}
		style:width={toPercent(right - left)}
		style:height={toPercent(bottom - top)}
	>
		{#if mark.outline}
			<svg viewBox="0 0 1 1" preserveAspectRatio="none">
				<!-- A hole in a surface that is larger than any photo. -->
				<path d="M-500-500h1000v1000h-1000zM{svgPoints(mark.outline)}z" />
				<polygon points={svgPoints(mark.outline)} />
			</svg>
		{/if}
		{#each CORNERS as corner (corner)}
			<i class={corner.split('-')} data-on={corner}></i>
		{/each}
	</div>
{/if}
{#if line}
	<svg viewBox="0 0 1 1" preserveAspectRatio="none"><polyline points={line} /></svg>
{/if}

<style>
	.mark {
		--shade: rgb(0 0 0 / 0.5);
		--frame: 2px;
		position: absolute;
		border: var(--frame) solid var(--yellow);
		box-shadow: 0 0 0 9999px var(--shade);
		cursor: move;
	}
	.freehand {
		--frame: 1.5px;
		border: var(--frame) dashed color-mix(in srgb, var(--yellow) 65%, transparent);
		box-shadow: none;
	}
	.fixed {
		pointer-events: none;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
	path {
		fill: var(--shade);
		fill-rule: evenodd;
	}
	polygon,
	polyline {
		fill: var(--yellow);
		fill-opacity: 0.12;
		stroke: var(--yellow);
		stroke-width: 2.5;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	polyline {
		fill: none;
	}

	/* A small dot on each corner. Its touch area lies mostly outside, so that small parts can be moved. */
	i {
		--dot: 16px;
		--ring: 2px;
		--touch: 44px;
		/* The dot's middle lies on the middle of the frame's line. */
		--outside: calc((var(--dot) + var(--frame)) / -2);
		/* The touch area ends 4px past the dot, counted from inside its ring. */
		--inwards: calc(-4px - var(--ring));
		position: absolute;
		width: var(--dot);
		height: var(--dot);
		border-radius: 50%;
		background: var(--yellow);
		border: var(--ring) solid var(--page);
		cursor: nwse-resize;
	}
	i::after {
		content: '';
		position: absolute;
		width: var(--touch);
		height: var(--touch);
	}
	.top {
		top: var(--outside);
	}
	.top::after {
		bottom: var(--inwards);
	}
	.bottom {
		bottom: var(--outside);
	}
	.bottom::after {
		top: var(--inwards);
	}
	.left {
		left: var(--outside);
	}
	.left::after {
		right: var(--inwards);
	}
	.right {
		right: var(--outside);
	}
	.right::after {
		left: var(--inwards);
	}
	.top.right,
	.bottom.left {
		cursor: nesw-resize;
	}
</style>
