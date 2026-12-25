<script lang="ts">
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
	import PhotoButtons from './PhotoButtons.svelte';
	import type { ScanProblem } from './scan-attempt.svelte.ts';

	interface Props {
		/** What went wrong with the last photo, if anything. */
		error: ScanProblem | null;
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
	{#if error === 'new-version'}
		<Button variant="main" size="large" onclick={() => location.reload()}>{text.scanning.reload}</Button>
	{:else}
		{#if canRetry}
			<Button variant="main" size="large" onclick={onretry}>{text.scanning.retry}</Button>
		{/if}
		<PhotoButtons {onpick} quiet={canRetry} />
	{/if}
</ButtonRow>
