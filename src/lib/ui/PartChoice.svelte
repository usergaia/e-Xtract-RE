<script lang="ts">
	import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
	import { PARTS } from '#lib/data/parts.ts';
	import { referenceImage } from '#lib/data/references.ts';

	/** An example photo to pick: "Which one looks like yours?" and the name list in the editor. */
	interface Props {
		device: DeviceId;
		label: PartLabel;
		pressed?: boolean;
		onclick: () => void;
	}

	let { device, label, pressed, onclick }: Props = $props();
</script>

<button type="button" aria-pressed={pressed} {onclick}>
	<img src={referenceImage(device, label)} width="480" height="360" alt="" loading="lazy" />
	<span>{PARTS[label].name}</span>
</button>

<style>
	button {
		border: 0;
		padding: 0;
		background: var(--panel);
		border-radius: 12px;
		overflow: hidden;
		text-align: left;
		font-weight: 600;
		transition:
			box-shadow var(--quick),
			background var(--quick);
	}
	button:hover {
		background: var(--raised);
		box-shadow: 0 0 0 3px var(--green-bright);
	}
	button[aria-pressed='true'] {
		background: var(--chosen);
		box-shadow: 0 0 0 3px var(--green-bright);
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		background: var(--ink);
	}
	span {
		display: block;
		padding: 11px 14px 12px;
	}
</style>
