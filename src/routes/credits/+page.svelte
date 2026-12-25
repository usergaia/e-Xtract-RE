<script lang="ts">
	import { DEVICE_PHOTOS, type CreditedPhoto } from '#lib/data/credits.ts';
	import { referenceCredits } from '#lib/data/references.ts';
	import CreditedPhotos from '#lib/ui/CreditedPhotos.svelte';
	import { text } from '#lib/text.ts';

	/** Several photos can come from one page; each page is listed once. */
	const once = (photos: CreditedPhoto[]) => [
		...new Map(photos.map((photo) => [photo.credit.url, photo])).values()
	];
</script>

<svelte:head><title>{text.app.title(text.credits.title)}</title></svelte:head>

<div class="wrap">
	<h1>{text.credits.title}</h1>
	<p class="soft">{text.credits.thanks}</p>
	<h2>{text.credits.devices}</h2>
	<CreditedPhotos photos={DEVICE_PHOTOS} />
	<h2>{text.credits.parts}</h2>
	<CreditedPhotos photos={once(referenceCredits())} />
</div>

<style>
	div {
		padding-block: clamp(20px, 3vw, 44px) var(--section);
	}
	p {
		max-width: 36em;
		margin-top: 16px;
	}
	h2 {
		font-size: 24px;
		margin: 56px 0 20px;
	}
</style>
