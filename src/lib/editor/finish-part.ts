import type { DeviceId, Part, Photo } from '#lib/contracts/part.ts';
import { PARTS } from '#lib/data/parts.ts';
import type { Mark } from './mark.ts';
import { findLabel } from './names.ts';

export interface EditedPart {
	device: DeviceId;
	/** null for a new part. */
	before: Part | null;
	mark: Mark;
	/** False when the place is still the scanner's own. */
	redrawn: boolean;
	closeUp: Photo | null;
	name: string;
	/** "Not sure" instead of a name. */
	unsure: boolean;
}

/** The part as it is saved: the person has looked at it, so nothing is left to check. */
export function finishPart(edited: EditedPart): Part {
	const { device, before, mark, redrawn, closeUp, name, unsure } = edited;
	const label = unsure ? null : findLabel(device, name);
	const sellable = !unsure && !(label && PARTS[label].disposal);
	const plan = before?.plan ?? null;
	return {
		id: before?.id ?? crypto.randomUUID(),
		label,
		customName: unsure || label ? null : name.trim(),
		status: unsure ? 'unsure' : 'confirmed',
		// The scanner's score was for the name it gave.
		score: before && before.label === label ? before.score : null,
		box: mark.box,
		outline: mark.outline,
		drawnByHand: redrawn || (before?.drawnByHand ?? true),
		closeUp,
		plan: plan === 'sell' && !sellable ? null : plan
	};
}
