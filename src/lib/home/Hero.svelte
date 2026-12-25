<script lang="ts">
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import LiftedLaptop from './LiftedLaptop.svelte';
</script>

<section class="wrap">
	<div class="say">
		<h1>{text.home.title}</h1>
		<p>{text.home.intro}</p>
		<Button href="/scan" variant="main" size="large">{text.home.start}</Button>
	</div>
	<LiftedLaptop />
</section>

<style>
	section {
		display: grid;
		gap: 40px;
		padding-block: clamp(20px, 2.4vw, 36px) 0;
	}
	.say {
		display: grid;
		gap: 24px;
		justify-items: start;
	}
	h1 {
		font-size: clamp(38px, 3.9vw, 56px);
		line-height: 1.05;
		letter-spacing: -0.032em;
	}
	p {
		font-size: 19px;
		color: var(--soft);
		max-width: 27em;
	}
	@media (max-width: 699px) {
		.say > :global(.button) {
			width: 100%;
		}
	}
	@media (min-width: 1000px) {
		section {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr);
			gap: clamp(32px, 4vw, 64px);
			align-items: center;
		}
	}
</style>
