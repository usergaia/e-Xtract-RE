<!-- Four white corners, like the frame in a camera app. Fills its positioned parent. -->
<svg aria-hidden="true">
	<svg><path d="M1 24V1h23" /></svg>
	<svg x="100%"><path d="M-24 1h23v23" /></svg>
	<svg y="100%"><path d="M1-24v23h23" /></svg>
	<svg x="100%" y="100%"><path d="M-24-1h23v-23" /></svg>
</svg>

<style>
	svg {
		overflow: visible;
	}
	svg:not(svg svg) {
		position: absolute;
		inset: 22px;
		width: calc(100% - 44px);
		height: calc(100% - 44px);
		pointer-events: none;
	}
	path {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
</style>
