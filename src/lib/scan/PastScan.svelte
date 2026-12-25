<script lang="ts">
	import type { Scan } from '#lib/contracts/storage.ts';
	import { DEVICES } from '#lib/data/devices.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import PartCrop from './PartCrop.svelte';
	import { shortDate } from './scan-date.ts';

	let { scan, onopen, onremove }: { scan: Scan; onopen: () => void; onremove: () => void } = $props();
	const titleId = $derived(`scan-${scan.id}`);
</script>

<li>
	<div class="tray" aria-hidden="true">
		{#each scan.parts as part (part.id)}
			<PartCrop {part} photo={scan.photo} />
		{/each}
	</div>
	<div id={titleId}>
		<h2>{DEVICES[scan.device].name}, {shortDate(scan.createdAt)}</h2>
		<p class="soft">{text.parts.found(scan.parts.length)}</p>
	</div>
	<div class="actions">
		<Button onclick={onopen} aria-describedby={titleId}>{text.scans.open}</Button>
		<Button variant="quiet" onclick={onremove} aria-describedby={titleId}>{text.scans.remove}</Button>
	</div>
</li>

<style>
	li {
		display: grid;
		gap: 14px;
		align-items: center;
		padding: 24px 0;
		border-top: 1px solid var(--line);
		/* Photos of scans further down aren't opened until someone scrolls to them. */
		content-visibility: auto;
		contain-intrinsic-height: auto 160px;
	}
	.tray {
		--crop-width: 104px;
		--crop-height: 72px;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 14px 16px;
		min-height: 112px;
		padding: 18px;
		border-radius: var(--radius-large);
		background: var(--panel);
	}
	h2 {
		font-size: 22px;
		letter-spacing: 0;
	}
	.actions {
		display: flex;
		gap: 12px;
	}
	@media (min-width: 700px) {
		li {
			grid-template-columns: minmax(0, 1fr) 200px auto;
			gap: 28px;
		}
	}
</style>
