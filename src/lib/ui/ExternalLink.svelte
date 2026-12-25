<script lang="ts">
	import type { Snippet } from 'svelte';
	import { text } from '#lib/text.ts';

	let { href, rel = '', children }: { href: string; rel?: string; children: Snippet } = $props();
</script>

<a {href} target="_blank" rel={`noopener ${rel}`.trim()}>
	{@render children()}<span class="visually-hidden"> ({text.app.opensNewTab})</span>
</a>
