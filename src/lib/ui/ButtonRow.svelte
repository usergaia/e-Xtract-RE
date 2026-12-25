<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The buttons to answer or go on with. On a phone they share the whole width. */
	let { children }: { children: Snippet } = $props();
</script>

<div>{@render children()}</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	@media (max-width: 599px) {
		div > :global(.button) {
			flex: 1 1 0;
			padding-inline: 14px;
		}
	}
</style>
