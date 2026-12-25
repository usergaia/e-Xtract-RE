<script lang="ts">
	import { text } from '#lib/text.ts';
	import CheckPicture from './CheckPicture.svelte';
	import PhotoPicture from './PhotoPicture.svelte';
	import PlanPicture from './PlanPicture.svelte';

	const steps = [
		{ title: text.home.photoStep, help: text.home.photoStepHelp, Picture: PhotoPicture },
		{ title: text.home.checkStep, help: text.home.checkStepHelp, Picture: CheckPicture },
		{ title: text.home.planStep, help: text.home.planStepHelp, Picture: PlanPicture }
	];
</script>

<section class="wrap" id="how">
	<h2>{text.home.how}</h2>
	<ol>
		{#each steps as { title, help, Picture } (title)}
			<li>
				<div class="picture"><Picture /></div>
				<h3>{title}</h3>
				<p>{help}</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		padding-top: var(--section);
	}
	h2 {
		font-size: clamp(27px, 2.6vw, 38px);
	}
	ol {
		display: grid;
		gap: 48px;
		margin-top: 36px;
	}
	.picture {
		height: clamp(230px, 21vw, 280px);
		background: var(--panel);
		border-radius: var(--radius-large);
		display: grid;
		place-items: center;
		position: relative;
	}
	h3 {
		margin: 22px 0 0;
		font-weight: 600;
		font-size: 20px;
		line-height: 1.3;
	}
	p {
		color: var(--soft);
		margin-top: 4px;
		max-width: 24em;
	}
	@media (min-width: 700px) {
		ol {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: clamp(16px, 1.8vw, 24px);
		}
	}
</style>
