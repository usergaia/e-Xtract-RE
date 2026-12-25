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
	import { ScanAttempt } from '#lib/scan/scan-attempt.svelte.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { focusHeading } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import SplitView from '#lib/scan/SplitView.svelte';
	import { disposeScanner, getScanner } from '#lib/scan/the-scanner.ts';
	import { text } from '#lib/text.ts';

	let { data } = $props();
	const model = $derived(MODELS[data.device]);
	const attempt = new ScanAttempt(loadPhoto, getScanner, disposeScanner);
	onDestroy(() => {
		attempt.cancel();
		disposeScanner();
	});

	async function follow(scanning: Promise<Detection[] | null>) {
		void tick().then(focusHeading);
		const detections = await scanning;
		if (detections && attempt.photo) {
			await session.begin(attempt.photo, detections);
			await goto(leftToCheck(session.parts).length ? '/scan/check' : '/scan/parts');
		} else if (attempt.error) {
			await tick();
			focusHeading();
		}
	}

	async function cancel() {
		attempt.cancel();
		await tick();
		focusHeading();
	}
</script>

<ScanScreen title={text.photo.title} step="photo" back="/scan/safety">
	<SplitView>
		{#snippet picture()}<PhotoPreview
				device={data.device}
				photo={attempt.photo}
				scanning={attempt.running}
			/>{/snippet}
		{#if attempt.running}
			<ScanProgress progress={attempt.progress} oncancel={cancel} />
		{:else}
			<ChoosePhoto
				{model}
				error={attempt.error}
				onpick={(file) => follow(attempt.start(file, model))}
				onretry={() => follow(attempt.retry(model))}
			/>
		{/if}
	</SplitView>
</ScanScreen>
