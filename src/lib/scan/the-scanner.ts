import type { Scanner } from '#lib/contracts/scanner.ts';
import { createScanner } from '#lib/ml/index.ts';

let scanner: Scanner | null = null;

/**
 * The photo screen's scanner. A loaded model holds 550 to 900 MB, too much for a phone while someone reads
 * the list of parts. So it is freed after every scan; loading it again takes up to a second, no download.
 */
export const getScanner = () => (scanner ??= createScanner());

/** Frees its memory. The next `getScanner()` makes a new one. */
export function disposeScanner() {
	scanner?.dispose();
	scanner = null;
}
