<script lang="ts">
	import type { Part, Size } from '#lib/contracts/part.ts';
	import type { Area } from './geometry.ts';
	import { placeLabels } from './label-places.ts';
	import { labelOnPhoto } from './part-names.ts';

	/** Names on the photo. They are measured first, then placed so that none covers another. */
	interface Props {
		marks: { part: Part; area: Area; colour: string }[];
		stage: Size;
		picked: string | null;
	}

	let { marks, stage, picked }: Props = $props();

	const widths = $state<Record<string, number>>({});
	const heights = $state<Record<string, number>>({});
	const labels = $derived(
		marks.map(({ part, area }) => ({ area, width: widths[part.id] ?? 0, height: heights[part.id] ?? 0 }))
	);
	const pickedIndex = $derived(marks.findIndex(({ part }) => part.id === picked));
	const places = $derived(placeLabels(labels, stage, pickedIndex));
</script>

{#each marks as { part, colour }, index (part.id)}
	<span
		class={{ shown: places[index]?.shown && widths[part.id] }}
		style:translate={`${places[index]?.left ?? 0}px ${places[index]?.top ?? 0}px`}
		bind:offsetWidth={widths[part.id]}
		bind:offsetHeight={heights[part.id]}
	>
		<i style:background={colour}></i>{labelOnPhoto(part)}
	</span>
{/each}

<style>
	span {
		position: absolute;
		left: 0;
		top: 0;
		max-width: 100%;
		padding: 7px 10px;
		border-radius: 6px;
		overflow: hidden;
		text-overflow: ellipsis;
		background: var(--dark);
		font-weight: 500;
		font-size: 14px;
		line-height: 1.1;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
	}
	.shown {
		opacity: 1;
	}
	i {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 7px;
		border-radius: 50%;
	}
</style>
