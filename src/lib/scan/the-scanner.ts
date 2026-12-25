import type { Scanner } from '#lib/contracts/scanner.ts';
import { createScanner } from '#lib/ml/index.ts';

let scanner: Scanner | null = null;

/** The one scanner of the scan screens. It keeps its model loaded, so a second photo is quick. */
export const getScanner = () => (scanner ??= createScanner());

/** Frees its memory. Called when someone leaves the scan screens. */
export function disposeScanner() {
	scanner?.dispose();
	scanner = null;
}
