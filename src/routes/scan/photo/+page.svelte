<script lang="ts">
	import { text } from '#lib/text.ts';
</script>

<svelte:head><title>{text.app.title(text.photo.title)}</title></svelte:head>

<div class="wrap"><h1>{text.photo.title}</h1></div>
