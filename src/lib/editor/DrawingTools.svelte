<script lang="ts">
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Sketch, Tool } from './sketch.svelte.ts';

	let { sketch }: { sketch: Sketch } = $props();

	const DRAWING_TOOLS: Tool[] = ['box', 'freehand'];
	const moving = $derived(sketch.tool === 'move');
</script>

<div class="tools">
	<div class="choice" role="group" aria-label={text.editor.tool}>
		{#each DRAWING_TOOLS as tool (tool)}
			<button type="button" aria-pressed={sketch.tool === tool} onclick={() => (sketch.tool = tool)}>
				{text.editor.tools[tool]}
			</button>
		{/each}
	</div>
	<div class="zoom">
		<Button
			size="small"
			aria-label={text.editor.zoomOut}
			disabled={!sketch.canZoomOut}
			onclick={() => sketch.zoomStep('out')}
		>
			<Icon name="minus" />
		</Button>
		<Button
			size="small"
			aria-label={text.editor.zoomIn}
			disabled={!sketch.canZoomIn}
			onclick={() => sketch.zoomStep('in')}
		>
			<Icon name="plus" />
		</Button>
	</div>
	<Button variant="quiet" size="small" disabled={!sketch.mark} onclick={() => sketch.setMark(null)}>
		{text.editor.clear}
	</Button>
	<!-- Last, so that the zoom buttons stay under the finger when this one appears. -->
	{#if sketch.canZoomOut}
		<Button size="small" aria-pressed={moving} onclick={() => (sketch.tool = moving ? 'box' : 'move')}>
			{text.editor.tools.move}
		</Button>
	{/if}
</div>

<style>
	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
	}
	.choice {
		display: flex;
		background: var(--dark);
		padding: 5px;
		border-radius: 12px;
	}
	.choice button {
		border: 0;
		background: none;
		min-height: 44px;
		border-radius: var(--radius);
		padding: 0 14px;
		font-size: 16px;
		color: var(--soft);
	}
	.choice button:hover {
		color: var(--ink);
	}
	.choice button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--dark);
		font-weight: 500;
	}
	.zoom {
		display: flex;
		gap: 6px;
	}
</style>
