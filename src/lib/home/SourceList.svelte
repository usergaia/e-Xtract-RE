<script lang="ts">
	import { HOME_SOURCES } from '#lib/data/sources.ts';
	import { text } from '#lib/text.ts';
	import ExternalMark from '#lib/ui/ExternalMark.svelte';
</script>

<section class="wrap" id="sources">
	<div>
		<h2>{text.home.sources}</h2>
		<p>{text.home.sourcesHelp}</p>
	</div>
	<ul>
		{#each HOME_SOURCES as { role, name, url } (role)}
			<li>
				<a href={url} target="_blank" rel="noopener"><span><b>{role}</b>{name}</span><ExternalMark /></a>
			</li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding-block: var(--section);
		display: grid;
		gap: 28px;
	}
	h2 {
		font-size: clamp(27px, 2.6vw, 38px);
		max-width: 12em;
	}
	p {
		color: var(--soft);
		margin-top: 14px;
	}
	li {
		border-top: 1px solid var(--line);
	}
	a {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 20px;
		padding: 16px 0;
		text-decoration: none;
		color: var(--soft);
	}
	b {
		display: block;
		font-weight: 600;
		font-size: 19px;
		color: var(--ink);
	}
	a:hover b {
		text-decoration: underline;
	}
	@media (min-width: 1000px) {
		section {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
			gap: clamp(40px, 6vw, 104px);
		}
		li:first-child {
			border-top: 0;
		}
		li:first-child a {
			padding-top: 4px;
		}
	}
</style>
