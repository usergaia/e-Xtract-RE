<script lang="ts">
	import FoundParts from '#lib/scan/FoundParts.svelte';
	import NoParts from '#lib/scan/NoParts.svelte';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';

	let { data } = $props();
	const scan = $derived(session.scan ?? data.scan);
	const count = $derived(scan.parts.length);
</script>

<ScanScreen
	title={count ? text.parts.found(count) : text.parts.none}
	step="parts"
	back={count ? '/scan' : '/scan/photo'}
>
	{#if count}<FoundParts {scan} />{:else}<NoParts photo={scan.photo} />{/if}
</ScanScreen>
