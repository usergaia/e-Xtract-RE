<script lang="ts">
	import type { Part } from '#lib/contracts/part.ts';
	import { adviceFor, describePart, PARTS } from '#lib/data/parts.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
	import Note from '#lib/ui/Note.svelte';
	import SourceNote from '#lib/ui/SourceNote.svelte';
	import { isConfirmed } from './part-changes.ts';
	import { fullName } from './part-names.ts';

	/** Name, description and warnings of one part. */
	let { part }: { part: Part } = $props();
	const about = $derived(part.label ? describePart(part.label) : null);
	const warning = $derived(part.label ? adviceFor(PARTS[part.label].warning) : null);
</script>

<div>
	<h1>{fullName(part)}</h1>
	{#if about}
		<p class="about">{about.text}</p>
		<p class="source">{text.app.from} <ExternalLink href={about.url}>{about.source}</ExternalLink></p>
	{/if}
</div>
{#if !isConfirmed(part)}
	<Note pictogram="question">
		<p>{text.part.askAgain}</p>
		<p class="compare"><Button href={`/scan/check?id=${part.id}`}>{text.part.compare}</Button></p>
	</Note>
{/if}
{#if warning}<SourceNote advice={warning} />{/if}

<style>
	h1 {
		overflow-wrap: anywhere;
	}
	.about {
		margin-top: 12px;
		font-size: clamp(18px, 1.6vw, 20px);
		line-height: 1.45;
		max-width: 32em;
		text-wrap: pretty;
	}
	/* Wikidata's descriptions start in lower case. The words stay theirs, only the look changes. */
	.about::first-letter {
		text-transform: uppercase;
	}
	.source {
		font-size: 15px;
		color: var(--soft);
		margin-top: 4px;
	}
	.compare {
		margin-top: 14px;
	}
</style>
