<script lang="ts">
	import type { Part, Photo } from '#lib/contracts/part.ts';
	import { areaSeenThrough, cropArea, photoOf, photoSeenThrough, placeAt, zoomOn } from './geometry.ts';
	import PartCrop from './PartCrop.svelte';
	import PartOutline from './PartOutline.svelte';
	import { showPhoto } from '#lib/photo/photo-urls.ts';

	/** The photo, darkened and zoomed in on one part that stays lit: "Is this a …?" */
	interface Props {
		part: Part;
		photo: Photo;
		/** Closer, and smaller on a phone, to leave room for the example photos. */
		close?: boolean;
	}

	let { part, photo, close = false }: Props = $props();

	/** Shape of the window: width divided by height. */
	const RATIO = 1.333;
	const NORMAL = { ratio: RATIO, fill: 0.5, most: 3.2 };
	const CLOSE = { ratio: RATIO, fill: 0.66, most: 5 };

	const source = $derived(photoOf(part, photo));
	const area = $derived(cropArea(part));
	const view = $derived(zoomOn(area, source, close ? CLOSE : NORMAL));
</script>

<div class={['window', { close }]} style:--ratio={RATIO}>
	<img {@attach showPhoto(source.blob)} style={placeAt(photoSeenThrough(view))} alt="" />
	<div class="part" style={placeAt(areaSeenThrough(view, area))}>
		<PartCrop {part} {photo} />
		<PartOutline outline={part.outline} colour="var(--yellow)" />
	</div>
</div>

<style>
	.window {
		position: relative;
		aspect-ratio: var(--ratio);
		border-radius: var(--radius-large);
		overflow: hidden;
		background: var(--dark);
	}
	img {
		position: absolute;
		max-width: none;
		filter: brightness(0.42) saturate(0.7);
	}
	.part {
		position: absolute;
	}
	@media (max-width: 599px) {
		.close {
			width: 58%;
			margin-inline: auto;
		}
	}
</style>
