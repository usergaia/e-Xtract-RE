<script lang="ts">
	import { youtubeSearch } from '#lib/data/links.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { SearchState } from './guide-search.svelte.ts';
	import GuideList from './GuideList.svelte';

	let { state, terms }: { state: SearchState; terms: string } = $props();

	const guides = $derived(state.step === 'done' ? state.guides : []);
	const heading = $derived.by(() => {
		if (state.step === 'failed') return { title: text.guides.failed, help: text.guides.failedHelp };
		if (guides.length) return { title: text.guides.results, help: text.guides.resultsHelp };
		return { title: text.guides.none, help: text.guides.noneHelp };
	});
</script>

<!-- Only the outcome is read out, not every guide. -->
<div class="results">
	<div aria-live="polite">
		{#if state.step === 'searching'}
			<p class="soft">{text.guides.searching}</p>
		{:else if state.step !== 'idle'}
			<h2>{heading.title}</h2>
			<p class="soft">{heading.help}</p>
		{/if}
	</div>
	{#if guides.length}<GuideList {guides} />{/if}
	{#if state.step === 'done' || state.step === 'failed'}
		<div><Button href={youtubeSearch(`${terms} removal`)}>{text.guides.youtube}</Button></div>
	{/if}
</div>

<style>
	.results {
		display: grid;
		gap: 20px;
		max-width: 860px;
	}
	h2 + p {
		margin-top: 12px;
	}
</style>
