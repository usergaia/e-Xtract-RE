<script lang="ts">
	import { page } from '$app/state';
	import { text } from '#lib/text.ts';
	import Logo from './Logo.svelte';

	const links = [
		{ href: '/#how', name: text.nav.how },
		{ href: '/scans', name: text.nav.scans },
		{ href: '/sources', name: text.nav.sources }
	];
</script>

<header class="wrap">
	<a class="home" href="/" aria-label={text.app.home}><Logo /></a>
	<nav aria-label={text.app.mainNav}>
		{#each links as { href, name } (href)}
			<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{name}</a>
		{/each}
	</nav>
</header>

<style>
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		min-height: clamp(76px, 7vw, 88px);
	}
	.home {
		width: 48px;
		height: 52px;
		display: grid;
		place-items: center;
		margin-left: -6px;
	}
	.home > :global(svg) {
		width: 40px;
		height: 40px;
	}
	nav {
		display: flex;
		gap: clamp(14px, 2.4vw, 34px);
	}
	nav a {
		text-decoration: none;
		min-height: 44px;
		display: flex;
		align-items: center;
	}
	nav a:hover,
	nav a[aria-current] {
		text-decoration: underline 2px var(--yellow);
		text-underline-offset: 8px;
	}
	@media (max-width: 699px) {
		nav a {
			font-size: 16px;
		}
	}
</style>
