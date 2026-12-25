<script lang="ts">
	/* eslint-disable @typescript-eslint/no-magic-numbers -- stand-in, will be replaced */
	import type { PartEditorProps } from '#lib/contracts/editor.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	/** STAND-IN, replaced by Builder 1: saves a fixed box named "Screw". The props stay the same. */
	let { part, onsave }: PartEditorProps = $props();

	const save = () =>
		onsave({
			id: part?.id ?? crypto.randomUUID(),
			label: 'screw',
			customName: null,
			status: 'confirmed',
			score: null,
			box: [0.1, 0.1, 0.2, 0.2],
			outline: null,
			drawnByHand: true,
			closeUp: null,
			plan: part?.plan ?? null
		});
</script>

<h1>{part ? text.editor.editTitle : text.editor.addTitle}</h1>
<Button variant="main" onclick={save}>{part ? text.editor.save : text.editor.add}</Button>
