<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import ExternalMark from './ExternalMark.svelte';

	/** A link when it has an href, otherwise a button. Links to other sites open in a new tab. */
	type Props = {
		variant?: 'main' | 'outline' | 'quiet';
		size?: 'large' | 'normal' | 'small';
		children: Snippet;
	} & Omit<HTMLButtonAttributes & HTMLAnchorAttributes, 'children' | 'class' | 'size'>;

	let { variant = 'outline', size = 'normal', children, href, type = 'button', ...rest }: Props = $props();

	const external = $derived(/^https?:/.test(href ?? ''));
</script>

{#if href}
	<a
		{...rest}
		class={['button', variant, size]}
		{href}
		target={external ? '_blank' : undefined}
		rel={external ? 'noopener' : undefined}
	>
		{@render children()}{#if external}<ExternalMark />{/if}
	</a>
{:else}
	<button {...rest} class={['button', variant, size]} type={type as 'button' | 'submit'}>
		{@render children()}
	</button>
{/if}
