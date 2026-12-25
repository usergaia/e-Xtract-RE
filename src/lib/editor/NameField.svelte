<script lang="ts">
	import type { DeviceId } from '#lib/contracts/part.ts';
	import { PARTS } from '#lib/data/parts.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import PartChoice from '#lib/ui/PartChoice.svelte';
	import { findLabel, suggestNames } from './names.ts';

	/** A known name, picked or typed, an own name, or "Not sure". */
	interface Props {
		device: DeviceId;
		name: string;
		unsure: boolean;
	}

	let { device, name = $bindable(), unsure = $bindable() }: Props = $props();

	const MAX_NAME_LENGTH = 40;
	const id = $props.id();
	let input: HTMLInputElement;

	const typed = $derived(name.trim());
	const chosen = $derived(findLabel(device, name));
	const choices = $derived(suggestNames(device, name));

	export const focus = () => input.focus();

	function setName(value: string) {
		name = value;
		unsure = false;
	}

	function toggleUnsure() {
		unsure = !unsure;
		if (unsure) name = '';
	}
</script>

<div class="field">
	<label for={id}>{text.editor.name}</label>
	<input
		{id}
		bind:this={input}
		bind:value={() => name, setName}
		autocomplete="off"
		maxlength={MAX_NAME_LENGTH}
		placeholder={text.editor.nameExample}
	/>
	<Button aria-pressed={unsure} onclick={toggleUnsure}>{text.editor.unsure}</Button>
</div>
{#if typed && !chosen}<p class="soft">{text.editor.ownName(typed)}</p>{/if}
{#if choices.pictured.length > 0}
	<div class="pictured">
		{#each choices.pictured as label (label)}
			<PartChoice {device} {label} pressed={label === chosen} onclick={() => setName(PARTS[label].name)} />
		{/each}
	</div>
{/if}
{#if choices.plain.length > 0}
	<div class="plain">
		{#each choices.plain as label (label)}
			<Button size="small" aria-pressed={label === chosen} onclick={() => setName(PARTS[label].name)}>
				{PARTS[label].name}
			</Button>
		{/each}
	</div>
{/if}

<style>
	.field {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 8px 10px;
	}
	label {
		font-weight: 600;
		grid-column: 1 / -1;
	}
	input {
		min-height: 52px;
		padding: 0 16px;
		border: 1px solid var(--soft);
		border-radius: var(--radius);
		background: var(--dark);
	}
	.pictured {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
		font-size: 15px;
		line-height: 1.25;
	}
	.plain {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
