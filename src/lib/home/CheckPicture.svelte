<script lang="ts">
	import { text } from '#lib/text.ts';
</script>

<div>
	<img
		src="/images/home/laptop.webp"
		width="1200"
		height="576"
		alt={text.home.checkStepPicture}
		loading="lazy"
	/>
	<svg viewBox="0 0 1600 768" aria-hidden="true">
		<path
			d="M346 313 1248 311 1303 618 1000 603 222 569zM1289 322h85l71 275-110-4zM685 49h201l2 83-11 48-13 38-96 10-66-18-43-54-0-28 18-49z"
		/>
		<path class="ask" d="M636 236h118v78H636z" />
	</svg>
	<b aria-hidden="true">?</b>
</div>

<style>
	div {
		position: relative;
		width: 88%;
	}
	img {
		width: 100%;
		height: auto;
		filter: brightness(0.55) drop-shadow(0 12px 12px rgb(0 0 0 / 0.45));
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: var(--green-bright);
		fill-opacity: 0.14;
		stroke: var(--green-bright);
		stroke-width: 7;
		stroke-linejoin: round;
	}
	.ask {
		fill: var(--yellow);
		fill-opacity: 0.22;
		stroke: var(--yellow);
	}
	b {
		position: absolute;
		left: 43.4%;
		top: 8%;
		transform: translateX(-50%);
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: var(--yellow);
		color: var(--dark);
		display: grid;
		place-items: center;
		font-weight: 600;
		font-size: 18px;
		line-height: 1;
	}
</style>
