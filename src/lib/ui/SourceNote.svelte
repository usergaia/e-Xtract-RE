<script lang="ts">
	import type { Advice } from '#lib/data/advice.ts';
	import { text } from '#lib/text.ts';
	import ExternalLink from './ExternalLink.svelte';
	import Note from './Note.svelte';

	/** A safety quote with its drawing and a link to who said it. */
	let { advice }: { advice: Advice } = $props();
</script>

<Note pictogram={advice.pictogram}>
	<blockquote>“{advice.text}”</blockquote>
	<p>{text.app.from} <ExternalLink href={advice.url}>{advice.source}</ExternalLink></p>
</Note>

<style>
	p {
		font-size: 15px;
		font-weight: 400;
		color: var(--soft);
		margin-top: 4px;
	}
</style>
