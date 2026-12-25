<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Photo } from '#lib/contracts/part.ts';
	import { showPhoto } from '#lib/photo/photo-urls.ts';

	/** The whole photo, in its own shape, as large as fits. `children` lie exactly on top of it. */
	interface Props {
		photo: Photo;
		alt?: string;
		/** Darkens the photo, so that what lies on top of it stands out. */
		dim?: boolean;
		width?: number;
		height?: number;
		children?: Snippet;
	}

	let {
		photo,
		alt = '',
		dim = false,
		width = $bindable(0),
		height = $bindable(0),
		children
	}: Props = $props();
</script>

<div style:--ratio={photo.width / photo.height} bind:clientWidth={width} bind:clientHeight={height}>
	<img class={{ dim }} {@attach showPhoto(photo.blob)} {alt} />
	{@render children?.()}
</div>

<style>
	div {
		--tallest: max(300px, 74svh);
		position: relative;
		width: min(100%, calc(var(--tallest) * var(--ratio)));
		aspect-ratio: var(--ratio);
		margin-inline: auto;
		border-radius: var(--radius-large);
		overflow: hidden;
		background: var(--dark);
	}
	img {
		width: 100%;
		height: 100%;
	}
	.dim {
		filter: brightness(0.42) saturate(0.7);
	}
</style>
