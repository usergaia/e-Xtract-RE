<script lang="ts">
	import { text } from '#lib/text.ts';
</script>

<svelte:head><title>{text.app.title(text.parts.found(0))}</title></svelte:head>

<div class="wrap"><h1>{text.parts.found(0)}</h1></div>
