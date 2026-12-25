<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import { text } from '#lib/text.ts';
	import Steps from './Steps.svelte';

	/** The frame of every scan screen: tab title, progress and back arrow. */
	type Props = { title: string; children: Snippet } & ComponentProps<typeof Steps>;

	let { title, step, back, children }: Props = $props();
</script>

<svelte:head><title>{text.app.title(title)}</title></svelte:head>

<Steps {step} {back} />
<div class="wrap screen">{@render children()}</div>

<style>
	.screen {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 40px;
		align-content: start;
		padding-block: 40px 64px;
	}
	@media (max-width: 599px) {
		.screen {
			gap: 28px;
			padding-top: 20px;
		}
	}
</style>
