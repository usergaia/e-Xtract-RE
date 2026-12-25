<script lang="ts">
	import type { Point } from '#lib/contracts/part.ts';
	import { svgPoints } from '#lib/photo/fractions.ts';

	/** The line around a part: its hand-drawn shape, or a rounded box. Fills its positioned parent. */
	let {
		outline,
		colour,
		thick = false
	}: { outline: Point[] | null; colour: string; thick?: boolean } = $props();
</script>

{#if outline}
	<svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" class={{ thick }} style:color={colour}>
		<polygon points={svgPoints(outline)} />
	</svg>
{:else}
	<span class={{ thick }} style:color={colour}></span>
{/if}

<style>
	svg,
	span {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		--line-width: 2px;
	}
	.thick {
		--line-width: 3px;
	}
	span {
		border-radius: 6px;
		box-shadow:
			0 0 0 var(--line-width) currentColor,
			0 2px 14px rgb(0 0 0 / 0.5);
	}
	svg {
		overflow: visible;
	}
	polygon {
		fill: none;
		stroke: currentColor;
		stroke-width: var(--line-width);
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
</style>
