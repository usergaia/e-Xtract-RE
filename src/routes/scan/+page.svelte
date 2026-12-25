<script lang="ts">
	import { goto } from '$app/navigation';
	import type { DeviceId } from '#lib/contracts/part.ts';
	import { DEVICE_IDS, deviceImage, DEVICES } from '#lib/data/devices.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';

	// Buttons, not links: a link would load the next screen on hover, before the device is known.
	function choose(device: DeviceId) {
		session.chooseDevice(device);
		void goto('/scan/safety');
	}
</script>

<ScanScreen title={text.device.title} step="device" back="/">
	<h1>{text.device.title}</h1>
	<ul>
		{#each DEVICE_IDS as device (device)}
			<li>
				<button type="button" onclick={() => choose(device)}>
					<img src={deviceImage(device)} width="800" height="600" alt="" />
					<b>{DEVICES[device].name}</b>
					<span class="soft">{text.device.kinds(DEVICES[device].parts.length)}</span>
				</button>
			</li>
		{/each}
	</ul>
</ScanScreen>

<style>
	ul {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px 16px;
	}
	button {
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
		display: grid;
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--radius-large);
		margin-bottom: 12px;
		transition: box-shadow var(--quick);
	}
	button:hover img {
		box-shadow: 0 0 0 3px var(--green-bright);
	}
	b {
		font-weight: 600;
		font-size: 20px;
		line-height: 1.2;
	}
	@media (min-width: 700px) {
		ul {
			grid-template-columns: repeat(4, 1fr);
			gap: 24px;
		}
	}
</style>
