<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Scan } from '#lib/contracts/storage.ts';
	import { leftToCheck } from '#lib/scan/part-changes.ts';
	import PastScan from '#lib/scan/PastScan.svelte';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import { notices } from '#lib/ui/notices.svelte.ts';

	/** null until they are read. Read here and not in `load`, which may keep an older list from a hover. */
	let scans = $state.raw<Scan[] | null>(null);
	let unavailable = $state(false);

	async function refresh() {
		try {
			scans = await session.past();
		} catch {
			scans = [];
			unavailable = true;
		}
	}
	onMount(refresh);

	async function open(scan: Scan) {
		await session.open(scan);
		await goto(leftToCheck(scan.parts).length ? '/scan/check' : '/scan/parts');
	}

	const showProblem = () => notices.show(text.app.problem);

	async function remove(scan: Scan) {
		try {
			const bringBack = await session.forget(scan);
			await refresh();
			notices.show(text.scans.removed, { undo: () => void bringBack().then(refresh, showProblem) });
		} catch {
			showProblem();
		}
	}
</script>

<svelte:head><title>{text.app.title(text.scans.title)}</title></svelte:head>

<div class="wrap">
	<h1>{text.scans.title}</h1>
	{#if scans?.length}
		<ul>
			{#each scans as scan (scan.id)}
				<PastScan {scan} onopen={() => open(scan)} onremove={() => remove(scan)} />
			{/each}
		</ul>
	{:else if scans}
		<p class="soft">{unavailable ? text.scans.unavailable : text.scans.empty}</p>
		<div><Button href="/scan" variant="main" size="large">{text.home.start}</Button></div>
	{/if}
</div>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 40px;
		padding-block: 40px 64px;
	}
</style>
