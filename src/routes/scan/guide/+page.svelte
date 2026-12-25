<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { CUSTOM_BUILT, DEVICES } from '#lib/data/devices.ts';
	import { adviceFor, PARTS } from '#lib/data/parts.ts';
	import { GuideSearch } from '#lib/guides/guide-search.svelte.ts';
	import GuideResults from '#lib/guides/GuideResults.svelte';
	import ModelForm from '#lib/guides/ModelForm.svelte';
	import { plainName, searchName } from '#lib/scan/part-names.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';
	import SourceNote from '#lib/ui/SourceNote.svelte';

	let { data } = $props();
	const { device } = $derived(data.scan);
	const part = $derived(data.part);
	const title = $derived(text.guides.title(plainName(part)));
	const warning = $derived(part.label ? adviceFor(PARTS[part.label].warning) : null);

	const guides = new GuideSearch();
	onDestroy(() => guides.stop());

	function search(model: string) {
		session.rememberModel(device, model);
		void guides.search(`${model || CUSTOM_BUILT} ${searchName(part)}`.trim());
	}

	// Someone who typed their model for another part doesn't have to do it again.
	const known = $derived(session.modelOf(device));
	onMount(() => {
		if (known || DEVICES[device].modelOptional) search(known);
	});
</script>

<ScanScreen {title} step="parts" back={`/scan/part?id=${part.id}`}>
	<h1>{title}</h1>
	{#if warning}<div class="warning"><SourceNote advice={warning} /></div>{/if}
	<ModelForm {device} model={known} onsearch={search} />
	<GuideResults state={guides.state} terms={guides.terms} />
</ScanScreen>

<style>
	h1 {
		overflow-wrap: anywhere;
	}
	.warning {
		max-width: 640px;
	}
</style>
