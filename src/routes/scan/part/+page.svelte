<script lang="ts">
	import type { Part } from '#lib/contracts/part.ts';
	import { inSentence } from '#lib/data/parts.ts';
	import { choosePlan } from '#lib/scan/part-changes.ts';
	import { fullName } from '#lib/scan/part-names.ts';
	import PartAbout from '#lib/scan/PartAbout.svelte';
	import PartCrop from '#lib/scan/PartCrop.svelte';
	import PlanChoice from '#lib/scan/PlanChoice.svelte';
	import PlanHelp from '#lib/scan/PlanHelp.svelte';
	import ScanScreen from '#lib/scan/ScanScreen.svelte';
	import { focusHeadingSoon, leaveTo, openedPart } from '#lib/scan/screen-changes.svelte.ts';
	import { session } from '#lib/scan/session.svelte.ts';
	import { text } from '#lib/text.ts';
	import Button from '#lib/ui/Button.svelte';
	import { notices } from '#lib/ui/notices.svelte.ts';

	let { data } = $props();
	/** Set when the part was just removed: it stays on screen until the list is there. */
	let removed = $state.raw<Part | null>(null);
	const part = $derived(removed ?? session.part(data.part.id) ?? data.part);
	const next = $derived(session.parts[session.parts.findIndex(({ id }) => id === part.id) + 1]);

	async function remove() {
		removed = part;
		const putBack = session.removePart(part.id);
		const undo = () => {
			putBack();
			void focusHeadingSoon();
		};
		notices.show(text.parts.removed(fullName(part)), { undo, stays: true });
		await leaveTo('/scan/parts');
	}
</script>

<ScanScreen title={fullName(part)} step="parts" back="/scan/parts">
	<div class="part">
		<div class="picture">
			<div class="mat">
				<PartCrop {part} photo={data.scan.photo} pictureName={openedPart.pictureName(part.id)} />
			</div>
			<div class="actions">
				<Button href={`/scan/edit?id=${part.id}`}>{text.part.edit}</Button>
				<Button variant="quiet" onclick={remove}>{text.part.remove}</Button>
			</div>
		</div>
		<div class="info">
			<PartAbout {part} />
			<section>
				<h2>{text.part.removeIt}</h2>
				<p class="soft">{text.part.removeItHelp}</p>
				<Button href={`/scan/guide?id=${part.id}`} variant="main">{text.part.findGuide}</Button>
			</section>
			<section>
				<h2>{text.part.plan}</h2>
				<PlanChoice {part} onchoose={(plan) => session.changePart(part.id, (p) => choosePlan(p, plan))} />
				<PlanHelp {part} device={data.scan.device} />
			</section>
			<div class="actions more">
				{#if next && !removed}
					<Button href={`/scan/part?id=${next.id}`}>{text.part.next(inSentence(fullName(next)))}</Button>
				{/if}
				<Button href="/scan/parts" variant={next ? 'quiet' : 'outline'}>{text.part.all}</Button>
			</div>
		</div>
	</div>
</ScanScreen>

<style>
	.part,
	.info {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 36px;
		align-items: start;
	}
	.info {
		max-width: 700px;
	}
	.picture,
	section {
		display: grid;
		gap: 14px;
	}
	section {
		justify-items: start;
	}
	h2 {
		font-size: 22px;
	}
	section > p {
		margin-top: -8px;
	}
	.mat {
		--crop-width: 400px;
		--crop-height: clamp(210px, 27vw, 320px);
		display: grid;
		place-items: center;
		min-height: clamp(230px, 30vw, 400px);
		padding: 24px;
		border-radius: var(--radius-large);
		background: var(--panel);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.more {
		border-top: 1px solid var(--line);
		padding-top: 20px;
	}
	@media (min-width: 1000px) {
		.part {
			grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		}
		.picture {
			position: sticky;
			top: 24px;
		}
	}
</style>
