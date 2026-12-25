<script lang="ts">
	import { text } from '#lib/text.ts';

	const plans = [
		{ name: text.part.plans.keep.name, image: 'fan', width: 234, height: 184 },
		{ name: text.part.plans.sell.name, image: 'ssd', width: 161, height: 287 },
		{ name: text.part.plans.recycle.name, image: 'battery', width: 820, height: 236 }
	];
</script>

<div>
	{#each plans as { name, image, width, height } (name)}
		<span>
			<img class={image} src={`/images/home/${image}.webp`} {width} {height} alt="" loading="lazy" />
			{name}
		</span>
	{/each}
</div>

<style>
	div {
		display: grid;
		grid-template-columns: repeat(3, auto);
		place-content: center;
		align-items: end;
		gap: clamp(12px, 1.8vw, 26px);
		padding: 0 8px;
	}
	span {
		display: grid;
		gap: 14px;
		justify-items: center;
		font-weight: 600;
		font-size: 16px;
		color: var(--green-bright);
	}
	img {
		height: auto;
		filter: drop-shadow(0 12px 12px rgb(0 0 0 / 0.45));
	}
	.fan {
		width: clamp(44px, 5.4vw, 78px);
	}
	.ssd {
		width: clamp(32px, 4vw, 58px);
	}
	.battery {
		width: clamp(72px, 11vw, 158px);
	}
	@media (max-width: 699px) {
		.fan {
			width: 76px;
		}
		.ssd {
			width: 56px;
		}
		.battery {
			width: 138px;
		}
	}
</style>
