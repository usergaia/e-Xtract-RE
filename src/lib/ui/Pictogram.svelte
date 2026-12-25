<script lang="ts">
	import { PICTOGRAMS, type PictogramName } from './pictograms.ts';

	let { name }: { name: PictogramName } = $props();
</script>

<svg
	viewBox="0 0 96 96"
	fill="none"
	stroke="currentColor"
	stroke-width="3.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- fixed drawings from pictograms.ts -->
	{@html PICTOGRAMS[name]}
</svg>
