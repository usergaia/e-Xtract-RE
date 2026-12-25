<script lang="ts">
	import { withArticle } from '#lib/data/parts.ts';
	import type { PartLabel } from '#lib/contracts/part.ts';
	import { PERCENT } from '#lib/photo/fractions.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';

	interface Props {
		label: PartLabel;
		score: number | null;
		/** "2 of 3 to check" */
		count: string;
		onyes: () => void;
		onno: () => void;
		onunsure: () => void;
	}

	let { label, score, count, onyes, onno, onunsure }: Props = $props();
</script>

<p class="soft" id="count">{count}</p>
<h1 aria-describedby="count">{text.check.isIt(withArticle(label))}</h1>
{#if score !== null}<p class="soft">{text.check.match(Math.round(score * PERCENT))}</p>{/if}
<ButtonRow>
	<Button size="large" onclick={onyes}>{text.check.yes}</Button>
	<Button size="large" onclick={onno}>{text.check.no}</Button>
	<Button size="large" onclick={onunsure}>{text.check.unsure}</Button>
</ButtonRow>
