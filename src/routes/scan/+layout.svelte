<script lang="ts">
	import type { Snippet } from 'svelte';
	import { holdPhotoUrl } from '#lib/photo/photo-urls.ts';
	import ScreenChanges from '#lib/scan/ScreenChanges.svelte';
	import { session } from '#lib/scan/session.svelte.ts';

	let { children }: { children: Snippet } = $props();

	// Keeps the photo ready between two screens, so that it doesn't blink.
	const photo = $derived(session.scan?.photo.blob);
	$effect(() => (photo ? holdPhotoUrl(photo).release : undefined));
</script>

<ScreenChanges />
{@render children()}
