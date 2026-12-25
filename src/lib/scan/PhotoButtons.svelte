<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { text } from '#lib/text.ts';
	import FileButton from '#lib/ui/FileButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';

	/** "Take photo" and "Upload photo". `quiet` when another button on the screen is the main one. */
	let { onpick, quiet = false }: { onpick: (file: File) => void; quiet?: boolean } = $props();

	/** Without a touch screen, a camera button would only open the same file window. */
	const hasTouchScreen = new MediaQuery('any-pointer: coarse');
	const main = $derived(quiet ? 'outline' : 'main');
</script>

{#if hasTouchScreen.current}
	<FileButton camera variant={main} size="large" {onpick}><Icon name="camera" />{text.photo.take}</FileButton>
	<FileButton size="large" {onpick}>{text.photo.upload}</FileButton>
{:else}
	<FileButton variant={main} size="large" {onpick}><Icon name="upload" />{text.photo.upload}</FileButton>
{/if}
