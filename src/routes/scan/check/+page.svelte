<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import type { Part, PartLabel } from '#lib/contracts/part.ts';
	import { DEVICES } from '#lib/data/devices.ts';
	import { lookAlikes } from '#lib/data/parts.ts';
	import AskPart from '#lib/scan/AskPart.svelte';
	import CompareParts from '#lib/scan/CompareParts.svelte';
	import NamePart from '#lib/scan/NamePart.svelte';
	import { confirm, forgetName, leftToCheck, markUnsure, nameAs } from '#lib/scan/part-changes.ts';
	import PartInPhoto from '#lib/scan/PartInPhoto.svelte';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { changeScreen } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import SplitView from '#lib/scan/SplitView.svelte';
	import { text } from '#lib/text.ts';

	type View = 'ask' | 'compare' | 'name';

	let { data } = $props();
	const { device, photo } = $derived(data.scan);
	/** Stays on screen until the next one is there, also after it was removed from the list. */
	let part = $derived(data.part);
	const firstView = $derived<View>(data.again ? 'compare' : 'ask');
	let view = $derived(firstView);
	let ruledOut = $state.raw<PartLabel[]>([]);

	const alike = $derived(lookAlikes(device, part.label ?? DEVICES[device].parts[0] ?? 'battery'));
	const otherNames = $derived(DEVICES[device].parts.filter((label) => !ruledOut.includes(label)));
	const left = $derived(leftToCheck(session.parts).length);
	const total = $derived(Math.max(session.toCheck, left));
	const position = $derived(Math.min(total, total - left + 1));

	const show = (next: View) => changeScreen(() => (view = next));

	function showNames(except: PartLabel[]) {
		ruledOut = except;
		void show('name');
	}

	/** Saves the answer and goes on with the next part, or to the list when this was the last one. */
	async function finish(saveAnswer: () => void) {
		const [next] = data.again ? [] : leftToCheck(session.parts).filter(({ id }) => id !== part.id);
		if (!next) {
			saveAnswer();
			return goto('/scan/parts', { replace: true });
		}
		return changeScreen(() => {
			saveAnswer();
			part = next;
			view = 'ask';
		});
	}

	const answer = (change: (part: Part) => Part) => finish(() => session.changePart(part.id, change));

	async function somethingElse() {
		session.changePart(part.id, forgetName);
		await goto(`/scan/edit?id=${part.id}`, { replace: leftToCheck(session.parts).length === 0 });
	}

	// The browser's Back button leads from the example photos to the question first.
	beforeNavigate(({ type, cancel }) => {
		if (type !== 'popstate' || view === firstView) return;
		cancel();
		void show(firstView);
	});
	const leave = $derived(data.again ? `/scan/part?id=${part.id}` : '/scan/photo');
</script>

<ScanScreen
	title={text.steps.check}
	step="check"
	back={view === firstView ? leave : () => void show(firstView)}
>
	<SplitView>
		{#snippet picture()}<PartInPhoto {part} {photo} close={view === 'compare'} />{/snippet}
		{#if view === 'ask' && part.label}
			<AskPart
				label={part.label}
				score={part.score}
				count={text.check.count(position, total)}
				onyes={() => answer(confirm)}
				onno={() => showNames(part.label ? [part.label] : [])}
				onunsure={() => show('compare')}
			/>
		{:else if view === 'compare'}
			<CompareParts
				{device}
				choices={alike}
				onpick={(label) => answer((part) => nameAs(part, label))}
				onnone={() => showNames(alike)}
				onunsure={() => answer(markUnsure)}
			/>
		{:else}
			<NamePart
				choices={otherNames}
				onpick={(label) => answer((part) => nameAs(part, label))}
				onother={somethingElse}
				onnotapart={() => finish(() => session.removePart(part.id))}
			/>
		{/if}
	</SplitView>
</ScanScreen>
