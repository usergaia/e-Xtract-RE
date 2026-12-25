import { afterNavigate, onNavigate } from '$app/navigation';
import { tick } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import { notices } from '#lib/ui/notices.svelte.ts';

/** The part whose picture flies from the list to its own page and back. */
class OpenedPart {
	id = $state<string | null>(null);

	/** The name that links both pictures for the browser. Only one element may have it at a time. */
	pictureName = (id: string) => (id === this.id ? 'part' : undefined);
}
export const openedPart = new OpenedPart();

const canAnimate = () => 'startViewTransition' in document && !prefersReducedMotion.current;

/** Tells keyboard and screen reader users where they are. */
export function focusHeading() {
	const heading = document.querySelector<HTMLElement>('main h1');
	if (!heading) return;
	heading.tabIndex = -1;
	heading.focus({ preventScroll: true });
}

/** Call once in a layout: fades between screens and moves the focus to the new heading. */
export function followScreenChanges() {
	onNavigate(async ({ to, complete }) => {
		notices.screenChanged();
		openedPart.id = to?.url.searchParams.get('id') ?? openedPart.id;
		await tick();
		if (!canAnimate()) return;
		await new Promise<void>((showNext) => {
			document.startViewTransition(async () => {
				showNext();
				await complete;
			});
		});
	});
	afterNavigate(({ type }) => {
		if (type !== 'enter') focusHeading();
	});
}

/** The same fade and focus for a change that stays at one address, such as the next question. */
export async function changeScreen(change: () => void) {
	const update = async () => {
		change();
		await tick();
		scrollTo({ top: 0, behavior: 'instant' });
		focusHeading();
	};
	if (canAnimate()) await document.startViewTransition(update).updateCallbackDone;
	else await update();
}
