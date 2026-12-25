<script lang="ts">
	import { text } from '#lib/text.ts';
	import { notices } from './notices.svelte.ts';

	function undo() {
		const takeBack = notices.undo;
		notices.hide();
		takeBack?.();
	}
</script>

<!-- The region is always there, so that screen readers notice when a message appears in it. -->
<div class="place" role="status">
	{#if notices.message}
		<!-- svelte-ignore a11y_no_static_element_interactions (they only keep the message from disappearing) -->
		<div
			class="notice"
			onpointerenter={() => notices.pause()}
			onpointerleave={() => notices.resume()}
			onfocusin={() => notices.pause()}
			onfocusout={() => notices.resume()}
		>
			<span>{notices.message}</span>
			{#if notices.undo}<button type="button" onclick={undo}>{text.parts.undo}</button>{/if}
		</div>
	{/if}
</div>

<style>
	.place {
		position: fixed;
		inset: auto 0 calc(24px + env(safe-area-inset-bottom));
		z-index: 10;
		display: grid;
		justify-items: center;
		padding-inline: 16px;
		pointer-events: none;
	}
	.notice {
		display: flex;
		gap: 18px;
		align-items: center;
		min-height: 52px;
		padding: 4px 20px;
		border-radius: var(--radius);
		background: var(--ink);
		color: var(--dark);
		font-weight: 500;
		pointer-events: auto;
		overflow-wrap: anywhere;
	}
	button {
		min-height: 44px;
		margin-right: -8px;
		padding: 0 8px;
		border: 0;
		background: none;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	button:focus-visible {
		outline-color: var(--green);
		outline-offset: -3px;
	}
</style>
