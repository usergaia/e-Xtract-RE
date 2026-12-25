<script lang="ts">
	import type { DeviceId } from '#lib/contracts/part.ts';
	import { DEVICES } from '#lib/data/devices.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';

	interface Props {
		device: DeviceId;
		model: string;
		onsearch: (model: string) => void;
	}

	let { device, model, onsearch }: Props = $props();
	const MAX_MODEL_LENGTH = 60;
	const info = $derived(DEVICES[device]);
	let typed = $derived(model);
	let missing = $state(false);
	let field: HTMLInputElement | undefined;

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const name = typed.trim();
		missing = !name && !info.modelOptional;
		if (missing) field?.focus();
		else onsearch(name);
	}
</script>

<form onsubmit={submit}>
	<label for="model">
		{text.guides.model}
		{#if info.modelOptional}<span class="soft">{text.guides.optional}</span>{/if}
	</label>
	<input
		id="model"
		autocomplete="off"
		maxlength={MAX_MODEL_LENGTH}
		placeholder={text.guides.example(info.exampleModel)}
		aria-invalid={missing}
		aria-describedby="model-problem"
		bind:value={typed}
		bind:this={field}
	/>
	<Button type="submit" variant="main">{text.guides.search}</Button>
	<p id="model-problem" role="alert">{missing ? text.guides.needModel : ''}</p>
</form>

<style>
	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 10px;
		max-width: 640px;
	}
	label,
	p {
		grid-column: 1 / -1;
	}
	label {
		font-weight: 500;
	}
	input {
		width: 100%;
		min-height: 54px;
		padding: 0 16px;
		border: 1px solid var(--soft);
		border-radius: var(--radius);
		background: var(--dark);
	}
	p {
		color: var(--yellow);
		font-weight: 500;
	}
	p:empty {
		display: none;
	}
</style>
