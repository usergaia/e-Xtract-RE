<script lang="ts">
	import type { Part, Photo } from '#lib/contracts/part.ts';
	import { clipShape, cropArea, photoOf, photoSeenThrough, placeAt, ratioOf } from './geometry.ts';
	import { showPhoto } from '#lib/photo/photo-urls.ts';

	/**
	 * One part, cut out of its photo. It fills its parent, or as much of `--crop-width` by
	 * `--crop-height` as its shape allows.
	 */
	interface Props {
		part: Part;
		photo: Photo;
		/** Links this picture to the same part's picture on the next screen. */
		pictureName?: string;
	}

	let { part, photo, pictureName }: Props = $props();
	const source = $derived(photoOf(part, photo));
	const area = $derived(cropArea(part));
</script>

<span
	style:--ratio={ratioOf(area, source)}
	style:clip-path={clipShape(part.outline)}
	style:view-transition-name={pictureName}
>
	<img {@attach showPhoto(source.blob)} style={placeAt(photoSeenThrough(area))} alt="" draggable="false" />
</span>

<style>
	span {
		display: block;
		position: relative;
		width: min(var(--crop-width, 100%), 100%, calc(var(--crop-height, 100vmax) * var(--ratio)));
		aspect-ratio: var(--ratio);
		border-radius: 4px;
		overflow: hidden;
	}
	img {
		position: absolute;
		max-width: none;
	}
</style>
