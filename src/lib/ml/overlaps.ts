import type { Box } from '#lib/contracts/part.ts';
import type { Detection } from '#lib/contracts/scanner.ts';

/**
 * Two finds that share more than this are the same object, found twice.
 *
 * The models only merge finds with the same name, and only above 0.7. In the 32 reference photos, one object
 * found twice shares 0.54 to 0.92 (a battery with two boxes, a board with two names). Different parts share
 * 0.28 at most (a motherboard in its case). 0.5 is on the high side of that gap on purpose: a board can fill
 * more of a small case, and a missing part is worse than one asked about twice.
 */
export const SAME_OBJECT_OVERLAP = 0.5;

const area = ([left, top, right, bottom]: Box) => Math.max(0, right - left) * Math.max(0, bottom - top);

/** Shared area divided by the area both cover together: 0 is apart, 1 is identical. */
export function overlap(a: Box, b: Box): number {
	const shared = area([
		Math.max(a[0], b[0]),
		Math.max(a[1], b[1]),
		Math.min(a[2], b[2]),
		Math.min(a[3], b[3])
	]);
	return shared === 0 ? 0 : shared / (area(a) + area(b) - shared);
}

/** Keeps the best-scoring find of every object, whatever name the others have. Best score first. */
export function removeDuplicates(detections: readonly Detection[]): Detection[] {
	const kept: Detection[] = [];
	for (const candidate of [...detections].sort((a, b) => b.score - a.score))
		if (kept.every(({ box }) => overlap(box, candidate.box) <= SAME_OBJECT_OVERLAP)) kept.push(candidate);
	return kept;
}
