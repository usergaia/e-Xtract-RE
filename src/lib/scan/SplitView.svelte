<script lang="ts">
	import type { Snippet } from 'svelte';

	/** A picture with something to read or answer beside it; on a phone, below it. */
	let { picture, children }: { picture: Snippet; children: Snippet } = $props();
</script>

<div class="split">
	<div>{@render picture()}</div>
	<div class="side">{@render children()}</div>
</div>

<style>
	.split,
	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px;
	}
	.side {
		gap: 16px;
		align-content: start;
	}
	@media (max-width: 599px) {
		.split {
			gap: 20px;
		}
	}
	@media (min-width: 1000px) {
		.split {
			grid-template-columns: minmax(0, 1.55fr) minmax(320px, 1fr);
			gap: clamp(36px, 4.4vw, 72px);
			align-items: center;
		}
	}
</style>
