<script lang="ts">
	import type { ScanErrorCode } from '#lib/contracts/scanner.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
	import PhotoButtons from './PhotoButtons.svelte';

	interface Props {
		/** What went wrong with the last photo, if anything. */
		error: ScanErrorCode | null;
		onpick: (file: File) => void;
		onretry: () => void;
	}

	let { error, onpick, onretry }: Props = $props();
	/** The same photo can be scanned again, unless the photo itself was the problem. */
	const canRetry = $derived(error !== null && error !== 'unreadable-photo');
</script>

<h1>{canRetry ? text.app.problem : text.photo.title}</h1>
{#if error}
	<p role="alert">{text.scanErrors[error]}</p>
{:else}
	<p>{text.photo.help}</p>
{/if}
<ButtonRow>
	{#if canRetry}
		<Button variant="main" size="large" onclick={onretry}>{text.scanning.retry}</Button>
	{/if}
	<PhotoButtons {onpick} quiet={canRetry} />
</ButtonRow>
