import type { Part } from '#lib/contracts/part.ts';
import { inSentence, PARTS, withArticle } from '#lib/data/parts.ts';
import { text } from '#lib/text.ts';
import { isConfirmed } from './part-changes.ts';

/** The plain name, or null for an unknown part. */
export const plainName = ({ label, customName }: Part) => (label ? PARTS[label].name : customName || null);

/** "Battery", "Possibly an NVMe SSD" or "Unknown part". */
export function fullName(part: Part) {
	const name = plainName(part);
	if (!name) return text.parts.unknown;
	if (isConfirmed(part)) return name;
	return text.parts.possibly(part.label ? withArticle(part.label) : inSentence(name));
}

/** For the small labels on the photo: "Battery", "NVMe SSD?" */
export function labelOnPhoto(part: Part) {
	const name = plainName(part);
	if (!name) return text.parts.unknown;
	return isConfirmed(part) ? name : `${name}?`;
}

/** What to look for on iFixit, YouTube and Carousell. Empty for an unknown part. */
export const searchName = ({ label, customName }: Part) =>
	label ? PARTS[label].searchTerm : (customName ?? '');
