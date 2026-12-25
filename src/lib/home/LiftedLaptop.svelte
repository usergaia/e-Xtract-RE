<script lang="ts">
	import { text } from '#lib/text.ts';
</script>

<!-- An opened laptop with two parts lifted straight out of it, measured in the photo's own pixels (1740 x 1080). -->
<div class="scene" role="img" aria-label={text.home.picture}>
	<img class="laptop" src="/images/home/laptop.webp" width="1200" height="576" alt="" fetchpriority="high" />
	<svg viewBox="0 0 1740 1080" aria-hidden="true">
		<g transform="translate(0 312)">
			<path
				class="slot"
				d="M346 313 800 311 1248 311 1250 325 1277 325 1283 372 1276 380 1263 382 1303 618 1200 614 1000 603 760 592 500 582 300 574 222 569 226 558 312 368 308 354 316 318z"
			/>
			<path class="slot" d="M1289 322h85l7 30 18 65 22 90 24 90-41 2-4 5h-12l-7-9-46-2-17-99-17-92-9-50z" />
			<path class="rise" d="M222 566V-40M1303 616V10M1335 592V120M1445 596V124" />
		</g>
	</svg>
	<img class="part battery" src="/images/home/battery.webp" width="820" height="236" alt="" />
	<img class="part ssd" src="/images/home/ssd.webp" width="161" height="287" alt="" />
	<span class="battery-name">{text.home.pictureBattery}</span>
	<span class="ssd-name">{text.home.pictureSsd}</span>
</div>

<style>
	.scene {
		position: relative;
		aspect-ratio: 1740 / 1080;
	}
	.scene > * {
		position: absolute;
	}
	svg {
		inset: 0;
		width: 100%;
		height: 100%;
	}
	img {
		height: auto;
	}
	.laptop {
		left: 0;
		top: 28.89%;
		width: 91.95%;
		filter: drop-shadow(0 26px 26px rgb(0 0 0 / 0.5));
	}
	.slot {
		fill: var(--dark);
		stroke: var(--yellow);
		stroke-width: 3;
	}
	.rise {
		fill: none;
		stroke: var(--yellow);
		stroke-width: 2.5;
		stroke-dasharray: 3 11;
		stroke-linecap: round;
	}
	.part {
		filter: drop-shadow(0 22px 16px rgb(0 0 0 / 0.6));
	}
	.battery {
		width: 62.41%;
		left: 12.64%;
		top: 1%;
	}
	.ssd {
		width: 9.25%;
		left: 73.91%;
		top: 15%;
	}
	span {
		font-weight: 500;
		font-size: clamp(14px, 1.25vw, 18px);
		line-height: 1.2;
	}
	.battery-name {
		right: 88.5%;
		top: 13%;
	}
	.ssd-name {
		left: 84.6%;
		top: 25%;
		white-space: nowrap;
	}
	@media (max-width: 699px) {
		.scene {
			margin: 20px calc(var(--gutter) * -1) 0 0;
		}
		.battery-name {
			right: auto;
			left: 0;
			top: -3%;
		}
		.ssd-name {
			left: 75.5%;
			top: 5.5%;
		}
	}
	@media (min-width: 1000px) {
		.scene {
			margin-right: clamp(-120px, -5vw, -20px);
		}
	}
</style>
