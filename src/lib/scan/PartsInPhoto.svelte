<script lang="ts">
	import type { Part, Photo } from '#lib/contracts/part.ts';
	import { cropArea, placeAt } from './geometry.ts';
	import { isConfirmed } from './part-changes.ts';
	import PartCrop from './PartCrop.svelte';
	import PartOutline from './PartOutline.svelte';
	import PhotoLabels from './PhotoLabels.svelte';
	import PhotoStage from './PhotoStage.svelte';

	/** The photo, darkened, with every part lit up and labelled. */
	interface Props {
		photo: Photo;
		parts: Part[];
		/** Id of the part someone points at, here or in the list. */
		picked: string | null;
	}

	let { photo, parts, picked = $bindable() }: Props = $props();
	let width = $state(0);
	let height = $state(0);

	const mark = (part: Part) => ({
		part,
		area: cropArea(part),
		colour: isConfirmed(part) ? 'var(--green-bright)' : 'var(--yellow)'
	});
	/** Parts with their own close-up aren't in this photo. Big ones come first, small ones lie on top. */
	const marks = $derived(
		parts
			.filter(({ closeUp }) => !closeUp)
			.map(mark)
			.sort((a, b) => b.area.width * b.area.height - a.area.width * a.area.height)
	);
</script>

<!-- Hidden from screen readers and the Tab key: the list beside it has the same links. -->
<PhotoStage {photo} dim bind:width bind:height>
	<div aria-hidden="true">
		{#each marks as { part, area, colour } (part.id)}
			<a
				href={`/scan/part?id=${part.id}`}
				tabindex="-1"
				style={placeAt(area)}
				class={{ faded: picked && part.id !== picked }}
				onpointerenter={() => (picked = part.id)}
				onpointerleave={() => (picked = null)}
			>
				<PartCrop {part} {photo} />
				<PartOutline
					outline={part.outline}
					colour={part.id === picked ? 'var(--ink)' : colour}
					thick={part.id === picked}
				/>
			</a>
		{/each}
		<PhotoLabels {marks} stage={{ width, height }} {picked} />
	</div>
</PhotoStage>

<style>
	a {
		position: absolute;
		transition: filter var(--quick);
	}
	/* Small parts are still easy to tap. */
	a::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: max(100%, 44px);
		height: max(100%, 44px);
		transform: translate(-50%, -50%);
	}
	.faded {
		filter: brightness(0.55);
	}
</style>
