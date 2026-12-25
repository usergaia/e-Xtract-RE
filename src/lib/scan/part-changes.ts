import type { Part, PartLabel, Plan } from '#lib/contracts/part.ts';
import type { Detection } from '#lib/contracts/scanner.ts';
import { PARTS } from '#lib/data/parts.ts';
import { CONFIRMED_SCORE, SHOW_SCORE } from '#lib/data/thresholds.ts';

/** Everything that can happen to a part, as plain functions: they return a new part or list and change nothing. */

const fromDetection = ({ label, score, box }: Detection): Part => ({
	id: crypto.randomUUID(),
	label,
	customName: null,
	status: score >= CONFIRMED_SCORE ? 'confirmed' : 'to-check',
	score,
	box,
	outline: null,
	drawnByHand: false,
	closeUp: null,
	plan: null
});

export const partsFrom = (detections: Detection[]): Part[] =>
	detections.filter(({ score }) => score >= SHOW_SCORE).map(fromDetection);

export const isConfirmed = (part: Part) => part.status === 'confirmed';

export const leftToCheck = (parts: Part[]) => parts.filter(({ status }) => status === 'to-check');

/** Batteries go to a drop-off point, and nobody should sell a part they can't name. */
const canSell = (part: Part) => isConfirmed(part) && !(part.label && PARTS[part.label].disposal);

export const plansFor = (part: Part): Plan[] =>
	canSell(part) ? ['keep', 'sell', 'recycle'] : ['keep', 'recycle'];

/** Drops a plan that no longer fits, for example "sell" after the part turned out to be a battery. */
export const withFittingPlan = (part: Part): Part =>
	part.plan && !plansFor(part).includes(part.plan) ? { ...part, plan: null } : part;

export const confirm = (part: Part): Part => ({ ...part, status: 'confirmed' });

export const markUnsure = (part: Part): Part => withFittingPlan({ ...part, status: 'unsure' });

export const nameAs = (part: Part, label: PartLabel): Part =>
	withFittingPlan({ ...part, label, customName: null, status: 'confirmed' });

/** "Something else": it is a part, but none of the known types. */
export const forgetName = (part: Part): Part => markUnsure({ ...part, label: null, customName: null });

/** Choosing the same plan again clears it. */
export const choosePlan = (part: Part, plan: Plan): Part => ({
	...part,
	plan: part.plan === plan ? null : plan
});

/** Replaces the part with the same id, or adds it at the end. */
export const withPart = (parts: Part[], changed: Part): Part[] =>
	parts.some(({ id }) => id === changed.id)
		? parts.map((part) => (part.id === changed.id ? changed : part))
		: [...parts, changed];

export const withoutPart = (parts: Part[], id: string): Part[] => parts.filter((part) => part.id !== id);

/** Puts a removed part back where it was. */
export const withPartAt = (parts: Part[], part: Part, index: number): Part[] =>
	parts.some(({ id }) => id === part.id) ? parts : parts.toSpliced(index, 0, part);
