<script lang="ts">
	import { ADVICE } from '#lib/data/advice.ts';
	import { DEVICES } from '#lib/data/devices.ts';
	import SafetyCard from '#lib/scan/SafetyCard.svelte';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	let { data } = $props();
	const advice = $derived(DEVICES[data.device].safety.map((id) => ADVICE[id]));
</script>

<ScanScreen title={text.safety.title} step="safety" back="/scan">
	<h1>{text.safety.title}</h1>
	<ul style:--cards={advice.length}>
		{#each advice as item (item.text)}
			<li><SafetyCard advice={item} /></li>
		{/each}
	</ul>
	<div class="next"><Button href="/scan/photo" variant="main" size="large">{text.safety.next}</Button></div>
</ScanScreen>

<style>
	ul {
		display: grid;
		gap: 12px;
	}
	li {
		display: grid;
	}
	@media (max-width: 599px) {
		.next {
			position: sticky;
			bottom: 0;
			margin-inline: calc(var(--gutter) * -1);
			padding: 12px var(--gutter) calc(14px + env(safe-area-inset-bottom));
			background: var(--page);
			display: grid;
		}
	}
	@media (min-width: 700px) {
		ul {
			grid-template-columns: repeat(var(--cards), minmax(0, 1fr));
			gap: clamp(12px, 1.7vw, 24px);
		}
	}
</style>
