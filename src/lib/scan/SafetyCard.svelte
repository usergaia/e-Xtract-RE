<script lang="ts">
	import type { Advice } from '#lib/data/advice.ts';
	import { text } from '#lib/text.ts';
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
	import Pictogram from '#lib/ui/Pictogram.svelte';

	let { advice }: { advice: Advice } = $props();
</script>

<div class="card">
	<Pictogram name={advice.pictogram} />
	<div>
		<blockquote>“{advice.text}”</blockquote>
		<p>{text.app.from} <ExternalLink href={advice.url}>{advice.source}</ExternalLink></p>
	</div>
</div>

<style>
	.card {
		display: grid;
		grid-template-columns: 72px minmax(0, 1fr);
		gap: 20px;
		align-content: start;
		padding: clamp(20px, 2vw, 28px);
		border-radius: var(--radius-large);
		background: var(--panel);
	}
	.card > :global(svg) {
		width: 100%;
		color: var(--yellow);
	}
	blockquote {
		font-size: 20px;
		line-height: 1.4;
		font-weight: 500;
		text-wrap: pretty;
	}
	p {
		margin-top: 4px;
		font-size: 16px;
		color: var(--soft);
	}
	@media (min-width: 700px) {
		.card {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}
		.card > :global(svg) {
			width: 92px;
		}
		p {
			margin-top: 16px;
		}
	}
</style>
