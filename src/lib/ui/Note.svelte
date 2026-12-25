<script lang="ts">
	import type { Snippet } from 'svelte';
	import Pictogram from './Pictogram.svelte';
	import type { PictogramName } from './pictograms.ts';

	/** A dark yellow box with a drawing, for things worth reading before going on. */
	let { pictogram, children }: { pictogram: PictogramName; children: Snippet } = $props();
</script>

<div class="note">
	<Pictogram name={pictogram} />
	<div>{@render children()}</div>
</div>

<style>
	.note {
		display: grid;
		grid-template-columns: clamp(40px, 5vw, 52px) minmax(0, 1fr);
		gap: 4px 20px;
		align-items: center;
		width: 100%;
		background: var(--note);
		border-radius: var(--radius-large);
		padding: 20px 24px;
		font-size: 19px;
		line-height: 1.4;
		font-weight: 500;
		text-wrap: pretty;
	}
	.note > :global(svg) {
		width: 100%;
		color: var(--yellow);
	}
</style>
