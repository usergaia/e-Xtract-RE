<script lang="ts">
	import { page } from '$app/state';
	import { text } from '#lib/text.ts';
	import Logo from './Logo.svelte';

	/** Photo credits are linked from the home page only. */
	const atHome = $derived(page.url.pathname === '/');
</script>

<footer>
	{#if atHome}
		<div class="wrap full">
			<div class="about">
				<Logo />
				<p>{text.app.privacy}</p>
			</div>

			<nav aria-label={text.app.footerNav}>
				<a href="/#how">{text.nav.how}</a>
				<a href="/scans">{text.nav.scans}</a>
				<a href="/sources">{text.nav.sources}</a>
				<a href="/credits">{text.nav.credits}</a>
			</nav>

			<p class="small">{text.app.nonCommercial}</p>

			<p class="small">
				{text.app.creditsTo}
				<a href="https://github.com/Thesis-Phaethon"
				target="_blank"
				rel="noopener noreferrer">
					{text.app.phaethonMentioned}
				</a>.
			</p>
		</div>
	{:else}
		<p class="wrap line">{text.app.privacy}</p>
	{/if}
</footer>

<style>
	.full {
		display: grid;
		gap: 36px;
		padding-block: 56px 48px;
	}
	footer:has(.full) {
		background: var(--dark);
	}
	.about :global(svg) {
		width: 52px;
		height: 52px;
	}
	.about p {
		font-size: 20px;
		line-height: 1.35;
		max-width: 20em;
		margin-top: 20px;
	}
	nav a {
		text-decoration: none;
		min-height: 44px;
		display: flex;
		align-items: center;
	}
	nav a:hover {
		text-decoration: underline;
	}
	.small,
	.line {
		font-size: 15px;
		color: var(--soft);
	}
	.line {
		padding-block: 24px 40px;
	}
	@media (min-width: 700px) {
		.full {
			grid-template-columns: 1.6fr 1fr;
		}
		.small {
			grid-column: 1 / -1;
		}
	}
</style>
