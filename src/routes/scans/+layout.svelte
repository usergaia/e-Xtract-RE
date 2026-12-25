<script lang="ts">
	import type { Snippet } from 'svelte';
	import ScreenChanges from '#lib/scan/ScreenChanges.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<ScreenChanges />
{@render children()}
