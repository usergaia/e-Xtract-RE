<script lang="ts">
	import type { PartLabel } from '#lib/contracts/part.ts';
	import { PARTS } from '#lib/data/parts.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	interface Props {
		choices: PartLabel[];
		onpick: (label: PartLabel) => void;
		/** It is a part, but not in the list. */
		onother: () => void;
		onnotapart: () => void;
	}

	let { choices, onpick, onother, onnotapart }: Props = $props();
</script>

<h1>{text.check.whatIsIt}</h1>
<div>
	{#each choices as label (label)}
		<Button size="small" onclick={() => onpick(label)}>{PARTS[label].name}</Button>
	{/each}
	<Button size="small" onclick={onother}>{text.check.somethingElse}</Button>
	<Button size="small" variant="quiet" onclick={onnotapart}>{text.check.notAPart}</Button>
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
</style>
