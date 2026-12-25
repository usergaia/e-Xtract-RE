<script lang="ts">
	import Notice from '#lib/ui/Notice.svelte';
	import { followScreenChanges } from './screen-changes.svelte.ts';

	/** For the layouts of the scan screens and "Past scans": fades, focus and the small messages. */
	followScreenChanges();
</script>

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
