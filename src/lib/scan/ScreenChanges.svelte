<script lang="ts">
	import { onDestroy } from 'svelte';
	import { refreshAll } from '$app/navigation';
	import Notice from '#lib/ui/Notice.svelte';
	import { followScreenChanges } from './screen-changes.svelte.ts';
	import { session } from './session.svelte.ts';

	/** For the layouts of the scan screens and "Past scans": fades, focus, small messages, and other tabs. */
	followScreenChanges();

	// The same scan may be open in another tab. Coming back runs `load` again, which reads the stored scan.
	const expectChanges = () => void (session.mayBeOutdated = true);
	onDestroy(expectChanges);

	function tabChanged() {
		expectChanges();
		if (document.visibilityState === 'visible') void refreshAll();
	}
</script>

<svelte:document onvisibilitychange={tabChanged} />

<Notice />

<style>
	:global {
		::view-transition-old(root),
		::view-transition-new(root) {
			animation-duration: 0.18s;
		}
		::view-transition-group(part) {
			animation-duration: 0.3s;
		}
	}
</style>
