<script lang="ts">
	import type { Part, Photo } from '#lib/contracts/part.ts';
	import { text } from '#lib/text.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { isConfirmed } from './part-changes.ts';
	import { fullName } from './part-names.ts';
	import PartCrop from './PartCrop.svelte';
	import { openedPart } from './screen-changes.svelte.ts';

	interface Props {
		photo: Photo;
		parts: Part[];
		/** Id of the part someone points at, here or in the photo. */
		picked: string | null;
	}

	let { photo, parts, picked = $bindable() }: Props = $props();
	const pick = (id: string) => () => (picked = id);
	const unpick = () => (picked = null);
</script>

<ul>
	{#each parts as part (part.id)}
		<li>
			<a
				href={`/scan/part?id=${part.id}`}
				onpointerenter={pick(part.id)}
				onpointerleave={unpick}
				onfocus={pick(part.id)}
				onblur={unpick}
			>
				<span class="picture"><PartCrop {part} {photo} pictureName={openedPart.pictureName(part.id)} /></span>
				<span>
					<b>{fullName(part)}</b>
					{#if !isConfirmed(part)}<small class="unsure">{text.parts.notConfirmed}</small>{/if}
					{#if part.plan}<small class="plan">{text.part.plans[part.plan].name}</small>{/if}
				</span>
				<Icon name="next" />
			</a>
		</li>
	{/each}
	<li>
		<a href="/scan/edit">
			<span class="picture"><i><Icon name="plus" /></i></span>
			<b class="add">{text.parts.add}</b>
		</a>
	</li>
</ul>

<style>
	ul {
		background: var(--panel);
		border-radius: var(--radius-large);
		overflow: hidden;
	}
	li + li {
		border-top: 1px solid var(--line);
	}
	a {
		display: grid;
		grid-template-columns: 104px minmax(0, 1fr) 22px;
		gap: 18px;
		align-items: center;
		min-height: 92px;
		padding: 12px 20px 12px 14px;
		text-decoration: none;
		transition: background var(--quick);
	}
	a:hover {
		background: var(--raised);
	}
	a:focus-visible {
		outline-offset: -3px;
		border-radius: var(--radius-large);
	}
	a > :global(svg) {
		color: var(--soft);
	}
	.picture {
		--crop-width: 100px;
		--crop-height: 66px;
		height: 68px;
		display: grid;
		place-items: center;
	}
	i {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1.5px dashed var(--soft);
		display: grid;
		place-items: center;
	}
	b {
		display: block;
		font-weight: 600;
		font-size: 18px;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.add {
		font-size: 17px;
	}
	small {
		display: block;
		margin-top: 2px;
		font-size: 15px;
	}
	.unsure {
		color: var(--yellow);
	}
	.plan {
		color: var(--green-bright);
	}
	@media (max-width: 599px) {
		a {
			grid-template-columns: 88px minmax(0, 1fr) 20px;
			gap: 14px;
		}
		.picture {
			--crop-width: 84px;
		}
	}
</style>
