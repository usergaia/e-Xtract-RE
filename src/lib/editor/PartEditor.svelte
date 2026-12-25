<script lang="ts">
	import { untrack } from 'svelte';
	import type { PartEditorProps } from '#lib/contracts/editor.ts';
	import { PARTS } from '#lib/data/parts.ts';
	import { loadPhoto } from '#lib/photo/load-photo.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import FileButton from '#lib/ui/FileButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import DrawingArea from './DrawingArea.svelte';
	import { finishPart } from './finish-part.ts';
	import NameField from './NameField.svelte';
	import { Sketch } from './sketch.svelte.ts';

	let { device, photo, part, onsave }: PartEditorProps = $props();

	// The part as it was when the editor opened. Changes stay here until they are saved.
	const before = untrack(() => part);
	const sketch = new Sketch(before && { box: before.box, outline: before.outline });
	let closeUp = $state.raw(before?.closeUp ?? null);
	let name = $state((before?.label ? PARTS[before.label].name : before?.customName) ?? '');
	let unsure = $state(before !== null && !before.label && !before.customName);

	let area: DrawingArea;
	let nameField: NameField;
	let problem: 'place' | 'name' | 'photo' | null = $state(null);
	const message = $derived.by(() => {
		if (problem === 'place' && !sketch.mark) return text.editor.needPlace;
		if (problem === 'name' && !name.trim() && !unsure) return text.editor.needName;
		return problem === 'photo' ? text.scanErrors['unreadable-photo'] : '';
	});

	async function useCloseUp(file: File) {
		problem = null;
		try {
			closeUp = await loadPhoto(file);
			sketch.reset();
		} catch {
			problem = 'photo';
		}
	}

	function useScanPhoto() {
		closeUp = null;
		sketch.reset();
	}

	function save(event: SubmitEvent) {
		event.preventDefault();
		const { mark, changed } = sketch;
		if (!mark) {
			problem = 'place';
			return area.focus();
		}
		if (!name.trim() && !unsure) {
			problem = 'name';
			return nameField.focus();
		}
		onsave(finishPart({ device, before, mark, redrawn: changed, closeUp, name, unsure }));
	}
</script>

<div class="editor">
	<DrawingArea bind:this={area} {sketch} photo={closeUp ?? photo} />
	<form onsubmit={save}>
		<div class="intro">
			<h1 tabindex="-1">{before ? text.editor.editTitle : text.editor.addTitle}</h1>
			<p class="soft">{text.editor.help}</p>
			<FileButton onpick={useCloseUp}>
				<Icon name="camera" />{closeUp ? text.editor.changeCloseUp : text.editor.closeUp}
			</FileButton>
			{#if closeUp}
				<Button variant="quiet" onclick={useScanPhoto}>{text.editor.useScanPhoto}</Button>
			{/if}
		</div>
		<NameField bind:this={nameField} {device} bind:name bind:unsure />
		<div class="save">
			<p role="alert">{message}</p>
			<Button variant="main" size="large" type="submit">{before ? text.editor.save : text.editor.add}</Button>
		</div>
	</form>
</div>

<style>
	.editor {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px clamp(36px, 4.4vw, 72px);
		align-items: start;
	}
	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
	}
	.intro {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
	}
	h1,
	.intro p {
		flex: 1 0 100%;
	}
	.save {
		position: sticky;
		bottom: 0;
		z-index: 1;
		display: grid;
		gap: 10px;
		background: var(--page);
		padding-block: 14px;
	}
	[role='alert'] {
		color: var(--yellow);
		font-weight: 500;
	}
	[role='alert']:empty {
		display: none;
	}
	@media (min-width: 1000px) {
		.editor {
			grid-template-columns: minmax(0, 1.55fr) minmax(320px, 1fr);
		}
		.save {
			justify-items: start;
		}
	}
</style>
