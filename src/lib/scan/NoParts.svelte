<script lang="ts">
	import type { Photo } from '#lib/contracts/part.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
	import PhotoStage from './PhotoStage.svelte';
	import SplitView from './SplitView.svelte';

	let { photo }: { photo: Photo } = $props();
</script>

<SplitView>
	{#snippet picture()}<PhotoStage {photo} alt={text.photo.preview} />{/snippet}
	<h1>{text.parts.none}</h1>
	<p>{text.parts.noneHelp}</p>
	<ButtonRow>
		<Button href="/scan/photo" variant="main" size="large">{text.parts.tryAgain}</Button>
		<Button href="/scan/edit" size="large">{text.parts.mark}</Button>
	</ButtonRow>
</SplitView>
