<script lang="ts">
	import { text } from '#lib/text.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Guide } from './ifixit.ts';

	let { guides }: { guides: Guide[] } = $props();
</script>

<ul>
	{#each guides as { title, url, image, difficulty } (url)}
		<li>
			<a href={url} target="_blank" rel="noopener">
				<span class="picture">
					{#if image}<img src={image} alt="" loading="lazy" referrerpolicy="no-referrer" />{/if}
				</span>
				<span>
					<b>{title}</b>
					{#if difficulty}<span class="soft">{text.guides.difficulty(difficulty)}</span>{/if}
					<span class="visually-hidden">({text.app.opensNewTab})</span>
				</span>
				<Icon name="external" />
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		border-bottom: 1px solid var(--line);
	}
	a {
		display: grid;
		grid-template-columns: 112px minmax(0, 1fr) 24px;
		gap: 18px;
		align-items: center;
		padding: 16px 0;
		border-top: 1px solid var(--line);
		text-decoration: none;
	}
	.picture {
		aspect-ratio: 4 / 3;
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--panel);
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	b {
		display: block;
		font-weight: 600;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	a:hover b {
		text-decoration: underline;
	}
	@media (max-width: 599px) {
		a {
			grid-template-columns: 84px minmax(0, 1fr) 20px;
			gap: 14px;
		}
	}
</style>
