<script lang="ts">
	import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import PartChoice from '#lib/ui/PartChoice.svelte';

	interface Props {
		device: DeviceId;
		choices: PartLabel[];
		onpick: (label: PartLabel) => void;
		onnone: () => void;
		onunsure: () => void;
	}

	let { device, choices, onpick, onnone, onunsure }: Props = $props();
</script>

<h1>{text.check.compare}</h1>
<div class="choices">
	{#each choices as label (label)}
		<PartChoice {device} {label} onclick={() => onpick(label)} />
	{/each}
</div>
<div class="answers">
	<Button onclick={onnone}>{text.check.noneOfThese}</Button>
	<Button onclick={onunsure}>{text.check.stillUnsure}</Button>
</div>

<style>
	.choices {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 14px;
	}
	.answers {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	@media (max-width: 599px) {
		.choices {
			gap: 10px;
		}
		/* Flatter pictures, so that the answers below them fit on the screen too. */
		.choices :global(img) {
			aspect-ratio: 3 / 2;
		}
		.answers > :global(.button) {
			flex: 1;
			padding-inline: 10px;
		}
	}
</style>
