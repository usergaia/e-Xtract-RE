<script lang="ts">
	import type { DeviceId, Photo } from '#lib/contracts/part.ts';
	import { deviceImage } from '#lib/data/devices.ts';
	import { text } from '#lib/text.ts';
	import CameraFrame from '#lib/ui/CameraFrame.svelte';
	import PhotoStage from './PhotoStage.svelte';

	/** An example of a good photo, until there is a real one. */
	let { device, photo, scanning }: { device: DeviceId; photo: Photo | null; scanning: boolean } = $props();
</script>

{#if photo}
	<PhotoStage {photo} alt={text.photo.preview}>
		{#if scanning}<span class="beam"></span>{/if}
	</PhotoStage>
{:else}
	<div class="example">
		<img src={deviceImage(device)} width="800" height="600" alt="" />
		<CameraFrame />
	</div>
{/if}

<style>
	.example {
		position: relative;
		border-radius: var(--radius-large);
		overflow: hidden;
	}
	.example > img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		filter: brightness(0.72);
	}
	.beam {
		position: absolute;
		inset: 0;
		border-top: 2px solid var(--green-bright);
		animation: sweep 1.2s ease-in-out infinite alternate;
	}
	@keyframes sweep {
		to {
			transform: translateY(calc(100% - 2px));
		}
	}
</style>
