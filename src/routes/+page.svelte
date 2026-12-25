<script lang="ts">
	import Hero from '#lib/home/Hero.svelte';
	import HowItWorks from '#lib/home/HowItWorks.svelte';
	import SourceList from '#lib/home/SourceList.svelte';
	import { text } from '#lib/text.ts';
</script>

<svelte:head>
	<title>{text.app.name}: {text.home.title.toLowerCase()}</title>
	<meta name="description" content={text.app.description} />
</svelte:head>

<Hero />
<HowItWorks />
<SourceList />
