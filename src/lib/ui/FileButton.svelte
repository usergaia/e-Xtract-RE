<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Looks like a Button, opens the photo picker (or the camera with `camera`). */
	interface Props {
		onpick: (file: File) => void;
		camera?: boolean;
		variant?: 'main' | 'outline' | 'quiet';
		size?: 'large' | 'normal' | 'small';
		children: Snippet;
	}

	let { onpick, camera = false, variant = 'outline', size = 'normal', children }: Props = $props();

	function pick(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		input.value = ''; // so that picking the same photo again still counts as a change
		if (file) onpick(file);
	}
</script>

<label class={['button', variant, size]}>
	{@render children()}
	<input
		class="visually-hidden"
		type="file"
		accept="image/*"
		capture={camera ? 'environment' : undefined}
		onchange={pick}
	/>
</label>
