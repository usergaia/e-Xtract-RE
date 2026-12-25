<script lang="ts">
	import type { Advice } from '#lib/data/advice.ts';
	import { text } from '#lib/text.ts';
	import ExternalLink from './ExternalLink.svelte';
	import Pictogram from './Pictogram.svelte';

	/** A safety quote with its drawing and a link to who said it. */
	let { advice }: { advice: Advice } = $props();
</script>

<div class="note">
	<Pictogram name={advice.pictogram} />
	<div>
		<blockquote>“{advice.text}”</blockquote>
		<p>{text.app.from} <ExternalLink href={advice.url}>{advice.source}</ExternalLink></p>
	</div>
</div>

<style>
	.note {
		display: grid;
		grid-template-columns: clamp(40px, 5vw, 52px) minmax(0, 1fr);
		gap: 4px 20px;
		align-items: center;
		background: var(--note);
		border-radius: var(--radius-large);
		padding: 20px 24px;
	}
	.note > :global(svg) {
		width: 100%;
		color: var(--yellow);
	}
	blockquote {
		font-size: 19px;
		line-height: 1.4;
		font-weight: 500;
		text-wrap: pretty;
	}
	p {
		font-size: 15px;
		color: var(--soft);
		margin-top: 4px;
	}
</style>
