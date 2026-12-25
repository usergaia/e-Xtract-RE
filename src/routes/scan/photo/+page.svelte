<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Detection } from '#lib/contracts/scanner.ts';
	import { MODELS } from '#lib/data/models.ts';
	import { loadPhoto } from '#lib/photo/load-photo.ts';
	import ChoosePhoto from '#lib/scan/ChoosePhoto.svelte';
	import { leftToCheck } from '#lib/scan/part-changes.ts';
	import PhotoPreview from '#lib/scan/PhotoPreview.svelte';
	import ScanProgress from '#lib/scan/ScanProgress.svelte';
	import { ScanRun } from '#lib/scan/scan-run.svelte.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { focusHeading } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import SplitView from '#lib/scan/SplitView.svelte';
	import { disposeScanner, getScanner } from '#lib/scan/the-scanner.ts';
	import { text } from '#lib/text.ts';

	let { data } = $props();
	const model = $derived(MODELS[data.device]);
	const run = new ScanRun(loadPhoto, getScanner, disposeScanner);
	onDestroy(() => {
		run.cancel();
		disposeScanner();
	});

	async function follow(scanning: Promise<Detection[] | null>) {
		void tick().then(focusHeading);
		const detections = await scanning;
		if (detections && run.photo) {
			await session.begin(run.photo, detections);
			await goto(leftToCheck(session.parts).length ? '/scan/check' : '/scan/parts');
		} else if (run.error) {
			await tick();
			focusHeading();
		}
	}

	async function cancel() {
		run.cancel();
		await tick();
		focusHeading();
	}
</script>

<ScanScreen title={text.photo.title} step="photo" back="/scan/safety">
	<SplitView>
		{#snippet picture()}<PhotoPreview
				device={data.device}
				photo={run.photo}
				scanning={run.running}
			/>{/snippet}
		{#if run.running}
			<ScanProgress progress={run.progress} oncancel={cancel} />
		{:else}
			<ChoosePhoto
				{model}
				error={run.error}
				onpick={(file) => follow(run.start(file, model))}
				onretry={() => follow(run.retry(model))}
			/>
		{/if}
	</SplitView>
</ScanScreen>
