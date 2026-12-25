<script lang="ts">
	import { page } from '$app/state';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	const NOT_FOUND = 404;
	const missing = $derived(page.status === NOT_FOUND);
	const title = $derived(missing ? text.app.notFound : text.app.problem);
</script>

<svelte:head><title>{text.app.title(title)}</title></svelte:head>

<div class="wrap">
	<h1>{title}</h1>
	<p class="soft">{missing ? text.app.notFoundHelp : text.app.problemHelp}</p>
	<Button href="/" variant="main">{text.app.goHome}</Button>
</div>

<style>
	div {
		display: grid;
		gap: 20px;
		justify-items: start;
		padding-block: 64px;
	}
</style>
