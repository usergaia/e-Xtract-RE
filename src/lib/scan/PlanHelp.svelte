<script lang="ts">
	import type { DeviceId, Part } from '#lib/contracts/part.ts';
	import { DEVICES } from '#lib/data/devices.ts';
	import { carousellSearch, US_EPA_EWASTE, RECYCLING_MAP } from '#lib/data/links.ts';
	import { adviceFor, PARTS } from '#lib/data/parts.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
	import SourceNote from '#lib/ui/SourceNote.svelte';
	import { searchName } from './part-names.ts';

	/** Where to go with the chosen plan. */
	let { part, device }: { part: Part; device: DeviceId } = $props();
	const disposal = $derived(part.label ? adviceFor(PARTS[part.label].disposal) : null);
	const prices = $derived(carousellSearch(`${DEVICES[device].name} ${searchName(part)}`));
</script>

{#if part.plan === 'sell'}
	<Button href={prices}>{text.part.prices}</Button>
{:else if part.plan === 'recycle'}
	{#if disposal}<SourceNote advice={disposal} />{/if}
	<div>
		<Button href={RECYCLING_MAP}>{text.part.maps}</Button>
		<ExternalLink href={US_EPA_EWASTE}>{text.part.usepa}</ExternalLink>
	</div>
{/if}

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 22px;
	}
	div > :global(a:not(.button)) {
		padding-block: 10px;
	}
</style>
