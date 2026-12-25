<script lang="ts">
	import type { ScanProgress } from '#lib/contracts/scanner.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	let { progress, oncancel }: { progress: ScanProgress | null; oncancel: () => void } = $props();
	const stage = $derived(progress?.stage ?? 'preparing');
	const download = $derived(progress?.stage === 'downloading' ? progress : null);
</script>

<div>
	<h1 aria-live="polite">{text.scanning[stage]}</h1>
	{#if download}
		<progress max={download.totalBytes} value={download.loadedBytes} aria-label={text.scanning.downloading}
		></progress>
	{/if}
	<p class="soft">{text.scanning.staysHere}</p>
	<Button size="large" onclick={oncancel}>{text.scanning.cancel}</Button>
</div>

<style>
	div {
		display: grid;
		gap: 16px;
		justify-items: start;
	}
	progress {
		appearance: none;
		width: 100%;
		height: 6px;
		border: 0;
		border-radius: 3px;
		overflow: hidden;
		background: var(--raised);
	}
	progress::-webkit-progress-bar {
		background: var(--raised);
	}
	progress::-webkit-progress-value {
		background: var(--green);
	}
	progress::-moz-progress-bar {
		background: var(--green);
	}
</style>
