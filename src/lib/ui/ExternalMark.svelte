<script lang="ts">
	import { text } from '#lib/text.ts';
	import Icon from './Icon.svelte';

	const SIZE = 18;
</script>

<Icon name="external" size={SIZE} /><span class="visually-hidden">({text.app.opensNewTab})</span>
