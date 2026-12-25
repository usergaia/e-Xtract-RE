<script lang="ts">
	import { text } from '#lib/text.ts';
</script>

<svelte:head><title>{text.app.title(text.device.title)}</title></svelte:head>

<div class="wrap"><h1>{text.device.title}</h1></div>
