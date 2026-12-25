<svg viewBox="0 0 64 64" aria-hidden="true">
	<path
		class="frame"
		d="M4 18v-7a7 7 0 0 1 7-7h7M46 4h7a7 7 0 0 1 7 7v7M60 46v7a7 7 0 0 1-7 7h-7M18 60h-7a7 7 0 0 1-7-7v-7"
	/>
	<path
		class="chip"
		fill-rule="evenodd"
		d="M23 12h5v6h8v-6h5v6.2a5 5 0 0 1 4.8 4.8H52v5h-6v8h6v5h-6.2a5 5 0 0 1-4.8 4.8V52h-5v-6h-8v6h-5v-6.2a5 5 0 0 1-4.8-4.8H12v-5h6v-8h-6v-5h6.2a5 5 0 0 1 4.8-4.8zM27 27v10h10V27z"
	/>
</svg>

<style>
	svg {
		overflow: visible;
	}
	.frame {
		fill: none;
		stroke: var(--green-bright);
		stroke-width: 6.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.chip {
		fill: var(--yellow);
		transition: transform var(--quick);
	}
	:global(a:hover) > svg .chip {
		transform: translateY(-4px);
	}
</style>
