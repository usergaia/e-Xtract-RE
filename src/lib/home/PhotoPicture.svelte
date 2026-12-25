<script lang="ts">
	import { text } from '#lib/text.ts';
	import CameraFrame from '#lib/ui/CameraFrame.svelte';
</script>

<CameraFrame />
<img
	src="/images/home/laptop.webp"
	width="1200"
	height="576"
	alt={text.home.photoStepPicture}
	loading="lazy"
/>

<style>
	img {
		width: 78%;
		height: auto;
		filter: drop-shadow(0 12px 12px rgb(0 0 0 / 0.45));
	}
</style>
