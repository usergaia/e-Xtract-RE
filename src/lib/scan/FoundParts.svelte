<script lang="ts">
	import type { Scan } from '#lib/contracts/storage.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import { notices } from '#lib/ui/notices.svelte.ts';
	import { downloadPicture } from './download.ts';
	import PartList from './PartList.svelte';
	import { drawParts } from './parts-picture.ts';
	import PartsInPhoto from './PartsInPhoto.svelte';

	let { scan }: { scan: Scan } = $props();
	/** Pointing at a part in the list lights it up in the photo, and the other way round. */
	let picked = $state<string | null>(null);

	async function saveImage() {
		try {
			downloadPicture(await drawParts(scan));
			notices.show(text.parts.imageSaved);
		} catch {
			notices.show(text.app.problem);
		}
	}
</script>

<div class="title">
	<h1>{text.parts.found(scan.parts.length)}</h1>
	<p class="soft">{text.parts.help}</p>
</div>
<div class="found">
	<PartsInPhoto photo={scan.photo} parts={scan.parts} bind:picked />
	<PartList photo={scan.photo} parts={scan.parts} bind:picked />
</div>
<div class="next">
	<Button href="/scans" variant="main">{text.parts.done}</Button>
	<Button onclick={saveImage}>{text.parts.saveImage}</Button>
</div>

<style>
	.title {
		display: grid;
		gap: 12px;
	}
	.found {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px;
		align-items: start;
	}
	.next {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	@media (min-width: 1000px) {
		.found {
			grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
		}
	}
</style>
