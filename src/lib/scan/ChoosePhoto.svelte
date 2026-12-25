<script lang="ts">
	import type { ModelSpec, ScanErrorCode } from '#lib/contracts/scanner.ts';
	import { ENGINE_DOWNLOAD_BYTES } from '#lib/data/models.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import { inMegabytes } from './megabytes.ts';
	import PhotoButtons from './PhotoButtons.svelte';
	import { getScanner } from './the-scanner.ts';

	interface Props {
		model: ModelSpec;
		/** What went wrong with the last photo, if anything. */
		error: ScanErrorCode | null;
		onpick: (file: File) => void;
		onretry: () => void;
	}

	let { model, error, onpick, onretry }: Props = $props();
	/** The same photo can be scanned again, unless the photo itself was the problem. */
	const canRetry = $derived(error !== null && error !== 'unreadable-photo');
	const firstDownload = $derived(inMegabytes(model.bytes + ENGINE_DOWNLOAD_BYTES));
	const downloaded = $derived(
		getScanner()
			.isDownloaded(model)
			.catch(() => false)
	);
</script>

<h1>{canRetry ? text.app.problem : text.photo.title}</h1>
{#if error}
	<p role="alert">{text.scanErrors[error]}</p>
{:else}
	<p>{text.photo.help}</p>
{/if}
<div>
	{#if canRetry}
		<Button variant="main" size="large" onclick={onretry}>{text.scanning.retry}</Button>
	{/if}
	<PhotoButtons {onpick} quiet={canRetry} />
</div>
{#await downloaded then isDownloaded}
	{#if !isDownloaded}<p class="soft">{text.photo.firstDownload(firstDownload)}</p>{/if}
{/await}

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	@media (max-width: 599px) {
		div > :global(.button) {
			flex: 1 1 0;
			padding-inline: 14px;
		}
	}
</style>
