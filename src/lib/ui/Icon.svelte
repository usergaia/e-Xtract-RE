<script lang="ts">
	import { ICONS, type IconName } from './icons.ts';

	let { name, size = 22 }: { name: IconName; size?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- fixed drawings from icons.ts -->
	{@html ICONS[name]}
</svg>

<style>
	svg {
		flex: none;
	}
</style>
