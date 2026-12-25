<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import { holdPhotoUrl } from '#lib/scan/photo-urls.ts';
	import ScreenChanges from '#lib/scan/ScreenChanges.svelte';
	import { session } from '#lib/scan/session.svelte.ts';
	import { disposeScanner } from '#lib/scan/the-scanner.ts';

	let { children }: { children: Snippet } = $props();

	// Keeps the photo ready between two screens, so that it doesn't blink.
	const photo = $derived(session.scan?.photo.blob);
	$effect(() => (photo ? holdPhotoUrl(photo).release : undefined));

	onDestroy(disposeScanner);
</script>

<ScreenChanges />
{@render children()}
