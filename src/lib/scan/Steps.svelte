<script lang="ts">
	import { text } from '#lib/text.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { STEPS, type StepName } from './steps.ts';

	interface Props {
		step: StepName;
		/** Where the back arrow leads: an address, or something to do on this screen. */
		back: string | (() => void);
	}

	let { step, back }: Props = $props();
	const current = $derived(STEPS.indexOf(step));
</script>

<div class="wrap">
	{#if typeof back === 'string'}
		<a class="back" href={back} aria-label={text.steps.back}><Icon name="back" /></a>
	{:else}
		<button class="back" type="button" onclick={back} aria-label={text.steps.back}>
			<Icon name="back" />
		</button>
	{/if}
	<ol aria-label={text.steps.label}>
		{#each STEPS as name, index (name)}
			<li class={{ done: index < current }} aria-current={index === current ? 'step' : undefined}>
				{text.steps[name]}
			</li>
		{/each}
	</ol>
</div>

<style>
	div {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.back {
		flex: none;
		width: 44px;
		height: 44px;
		margin-left: -10px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		display: grid;
		place-items: center;
	}
	.back:hover {
		background: var(--panel);
	}
	ol {
		flex: 1;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 6px;
	}
	li {
		border-top: 3px solid var(--raised);
		padding-top: 6px;
		font-size: 15px;
		line-height: 1.2;
		color: var(--soft);
	}
	.done {
		border-color: var(--green);
	}
	[aria-current] {
		border-color: var(--yellow);
		color: var(--ink);
	}
	@media (max-width: 599px) {
		li {
			font-size: 13px;
		}
	}
</style>
