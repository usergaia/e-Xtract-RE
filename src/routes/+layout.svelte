<script lang="ts">
	import '@fontsource-variable/schibsted-grotesk/wght.css';
	import '../app.css';
	import type { Snippet } from 'svelte';
	import SiteFooter from '#lib/ui/SiteFooter.svelte';
	import SiteHeader from '#lib/ui/SiteHeader.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<SiteHeader />
<main>{@render children()}</main>
<SiteFooter />
