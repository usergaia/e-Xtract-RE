<script lang="ts">
	import type { CreditedPhoto } from '#lib/data/credits.ts';
	import ExternalLink from './ExternalLink.svelte';

	let { photos }: { photos: CreditedPhoto[] } = $props();
</script>

<ul>
	{#each photos as { image, credit } (image)}
		<li>
			<img src={image} width="480" height="360" alt="" loading="lazy" />
			<p class="title"><ExternalLink href={credit.url}>{credit.title}</ExternalLink></p>
			<p>{credit.author}</p>
			<p>
				{#if credit.licenseUrl}
					<ExternalLink href={credit.licenseUrl} rel="license">{credit.license}</ExternalLink>
				{:else}
					{credit.license}
				{/if}
			</p>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(clamp(150px, 17vw, 230px), 1fr));
		gap: 28px clamp(14px, 1.7vw, 24px);
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 10px;
		background: var(--panel);
		margin-bottom: 10px;
	}
	p {
		font-size: 15px;
		line-height: 1.6;
		color: var(--soft);
	}
	.title {
		font-size: 16px;
		line-height: 1.4;
		font-weight: 500;
		color: var(--ink);
		overflow-wrap: anywhere;
	}
</style>
