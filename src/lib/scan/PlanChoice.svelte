<script lang="ts">
	import type { Part, Plan } from '#lib/contracts/part.ts';
	import { text } from '#lib/text.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { plansFor } from './part-changes.ts';

	/** Keep, sell or recycle. Pressing the chosen one again clears it. */
	let { part, onchoose }: { part: Part; onchoose: (plan: Plan) => void } = $props();
	const plans = $derived(plansFor(part));
	const ICON_SIZE = 26;
</script>

<div role="group" aria-label={text.part.plan} style:--plans={plans.length}>
	{#each plans as plan (plan)}
		<button type="button" aria-pressed={part.plan === plan} onclick={() => onchoose(plan)}>
			<Icon name={plan} size={ICON_SIZE} />
			<b>{text.part.plans[plan].name}</b>
			<span>{text.part.plans[plan].help}</span>
		</button>
	{/each}
</div>

<style>
	div {
		display: grid;
		gap: 10px;
		width: 100%;
	}
	button {
		display: grid;
		grid-template-columns: 28px minmax(0, 1fr);
		gap: 0 14px;
		align-items: center;
		padding: 14px 18px;
		border: 1.5px solid var(--line);
		border-radius: 12px;
		background: none;
		text-align: left;
		transition:
			background var(--quick),
			border-color var(--quick);
	}
	button > :global(svg) {
		grid-row: 1 / 3;
		color: var(--soft);
	}
	b {
		font-weight: 600;
		font-size: 18px;
		line-height: 1.3;
	}
	span {
		font-size: 15px;
		line-height: 1.35;
		color: var(--soft);
	}
	button:hover {
		background: var(--panel);
	}
	button[aria-pressed='true'] {
		border-color: var(--green-bright);
		background: var(--chosen);
	}
	button[aria-pressed='true'] > :global(svg) {
		color: var(--green-bright);
	}
	@media (min-width: 700px) {
		div {
			grid-template-columns: repeat(var(--plans), minmax(0, 1fr));
		}
		button {
			grid-template-columns: minmax(0, 1fr);
			gap: 4px;
			align-content: start;
			padding: 18px;
		}
		button > :global(svg) {
			grid-row: auto;
			margin-bottom: 8px;
		}
	}
</style>
