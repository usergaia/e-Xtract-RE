<script lang="ts">
	import type { Part } from '#lib/contracts/part.ts';
	import PartEditor from '#lib/editor/PartEditor.svelte';
	import { leftToCheck } from '#lib/scan/part-changes.ts';
	import { fullName } from '#lib/scan/part-names.ts';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { leaveTo } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';
	import { notices } from '#lib/ui/notices.svelte.ts';

	let { data } = $props();
	const partPage = $derived(data.part && (`/scan/part?id=${data.part.id}` as const));

	async function save(part: Part) {
		session.putPart(part);
		notices.show(partPage ? text.parts.changed : text.parts.added(fullName(part)), { stays: true });
		// "Something else" leads here in the middle of the questions: then they go on.
		const unfinished = leftToCheck(session.parts).length > 0;
		await leaveTo(partPage ? (unfinished ? '/scan/check' : partPage) : '/scan/parts');
	}
</script>

<ScanScreen
	title={data.part ? text.editor.editTitle : text.editor.addTitle}
	step="parts"
	back={partPage ?? '/scan/parts'}
>
	{#key data.part?.id}
		<PartEditor device={data.scan.device} photo={data.scan.photo} part={data.part} onsave={save} />
	{/key}
</ScanScreen>
