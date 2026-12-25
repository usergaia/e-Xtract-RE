<script lang="ts">
	import type { Point } from '#lib/contracts/part.ts';
	import { CORNERS } from './mark.ts';
	import type { Sketch } from './sketch.svelte.ts';
	import { toArea, toPercent } from './view.ts';

	/** The marked part: everything around it goes dark, and it can be pulled at its corners. */
	let { sketch }: { sketch: Sketch } = $props();

	const join = (points: readonly Point[]) => points.map((point) => point.join()).join(' ');

	const mark = $derived(sketch.mark);
	const [left, top] = $derived(toArea(sketch.view, [mark?.box[0] ?? 0, mark?.box[1] ?? 0]));
	const [right, bottom] = $derived(toArea(sketch.view, [mark?.box[2] ?? 0, mark?.box[3] ?? 0]));
	const line = $derived(join(sketch.line.map((point) => toArea(sketch.view, point))));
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
				<path d="M-500-500h1000v1000h-1000zM{join(mark.outline)}z" />
				<polygon points={join(mark.outline)} />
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
		position: absolute;
		border: 2px solid var(--yellow);
		box-shadow: 0 0 0 9999px var(--shade);
		cursor: move;
	}
	.freehand {
		border: 1.5px dashed rgb(249 240 71 / 0.65);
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
		fill: rgb(249 240 71 / 0.12);
		stroke: var(--yellow);
		stroke-width: 2.5;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	polyline {
		fill: none;
	}

	/* A small dot with a touch area of 44 px, which lies mostly outside so that small parts can be moved. */
	i {
		--dot: 16px;
		--outside: -9px;
		position: absolute;
		width: var(--dot);
		height: var(--dot);
		border-radius: 50%;
		background: var(--yellow);
		border: 2px solid var(--page);
		cursor: nwse-resize;
	}
	i::after {
		content: '';
		position: absolute;
		width: 44px;
		height: 44px;
	}
	.top {
		top: var(--outside);
	}
	.top::after {
		bottom: -6px;
	}
	.bottom {
		bottom: var(--outside);
	}
	.bottom::after {
		top: -6px;
	}
	.left {
		left: var(--outside);
	}
	.left::after {
		right: -6px;
	}
	.right {
		right: var(--outside);
	}
	.right::after {
		left: -6px;
	}
	.top.right,
	.bottom.left {
		cursor: nesw-resize;
	}
</style>
