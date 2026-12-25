<script lang="ts">
	import { SOURCES } from '#lib/data/sources.ts';
	import { text } from '#lib/text.ts';
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
</script>

<svelte:head><title>{text.app.title(text.sources.title)}</title></svelte:head>

<div class="wrap">
	<h1>{text.sources.title}</h1>
	<p class="soft intro">{text.sources.help}</p>
	<ul>
		{#each SOURCES as { topic, name, url, use, terms } (topic + name)}
			<li>
				<p class="soft">{topic}</p>
				<div>
					<p class="name"><ExternalLink href={url}>{name}</ExternalLink></p>
					<p class="soft">{use}</p>
				</div>
				<p class="soft terms">{terms}</p>
			</li>
		{/each}
	</ul>
</div>

<style>
	.wrap {
		padding-block: 40px var(--section);
	}
	.intro {
		max-width: 38em;
		margin: 12px 0 40px;
	}
	ul {
		max-width: 1080px;
		border-bottom: 1px solid var(--line);
	}
	li {
		display: grid;
		gap: 6px;
		padding: 20px 0;
		border-top: 1px solid var(--line);
		font-size: 16px;
	}
	.name {
		font-size: 18px;
		color: var(--green-bright);
	}
	@media (min-width: 700px) {
		li {
			grid-template-columns: 130px minmax(0, 1fr) 170px;
			gap: 24px;
			align-items: baseline;
		}
		.terms {
			text-align: right;
		}
	}
</style>
