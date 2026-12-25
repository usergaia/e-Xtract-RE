<script lang="ts">
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { updated } from '$app/state';
	import type { Detection } from '#lib/contracts/scanner.ts';
	import { MODELS } from '#lib/data/models.ts';
	import { loadPhoto } from '#lib/photo/load-photo.ts';
	import ChoosePhoto from '#lib/scan/ChoosePhoto.svelte';
	import { leftToCheck } from '#lib/scan/part-changes.ts';
	import PhotoPreview from '#lib/scan/PhotoPreview.svelte';
	import ScanProgress from '#lib/scan/ScanProgress.svelte';
	import { ScanAttempt } from '#lib/scan/scan-attempt.svelte.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { focusHeadingSoon } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import SplitView from '#lib/scan/SplitView.svelte';
	import { disposeScanner, getScanner } from '#lib/scan/the-scanner.ts';
	import { text } from '#lib/text.ts';

	let { data } = $props();
	const model = $derived(MODELS[data.device]);
	const attempt = new ScanAttempt({
		openPhoto: loadPhoto,
		getScanner,
		freeScanner: disposeScanner,
		hasNewVersion: () => updated.check()
	});
	onDestroy(() => {
		attempt.cancel();
		disposeScanner();
	});

	async function follow(scanning: Promise<Detection[] | null>) {
		void focusHeadingSoon();
		const detections = await scanning;
		const { photo, error } = attempt;
		if (error) await focusHeadingSoon();
		if (!detections || !photo) return;
		await session.begin(photo, detections);
		// Cancelled, or left this screen, while the scan was being saved.
		if (attempt.photo !== photo) return;
		await goto(leftToCheck(session.parts).length ? '/scan/check' : '/scan/parts');
	}

	async function cancel() {
		attempt.cancel();
		await focusHeadingSoon();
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
				error={attempt.error}
				onpick={(file) => follow(attempt.start(file, model))}
				onretry={() => follow(attempt.retry(model))}
			/>
		{/if}
	</SplitView>
</ScanScreen>
