import { IFIXIT_HOME, ifixitGuideSearch } from '#lib/data/links.ts';

export interface Guide {
	title: string;
	url: string;
	image: string | null;
	/** "Easy", "Moderate", … in iFixit's own words. */
	difficulty: string | null;
}

const MOST_GUIDES = 6;
const TIME_LIMIT_MS = 8000;

type Fields = Record<string, unknown>;
const fieldsOf = (value: unknown): Fields => (typeof value === 'object' && value ? (value as Fields) : {});
const textOf = (value: unknown) => (typeof value === 'string' && value ? value : null);
const urlStartingWith = (start: string, value: unknown) => {
	const url = textOf(value);
	return url?.startsWith(start) ? url : null;
};

function readGuide(value: unknown): Guide[] {
	const { title, url, image, difficulty } = fieldsOf(value);
	const name = textOf(title);
	const address = urlStartingWith(IFIXIT_HOME, url);
	if (!name || !address) return [];
	const { standard, medium } = fieldsOf(image);
	return [
		{
			title: name,
			url: address,
			image: urlStartingWith('https://', standard) ?? urlStartingWith('https://', medium),
			difficulty: textOf(difficulty)
		}
	];
}

/**
 * Reads iFixit's answer without trusting it: only links to iFixit and https pictures get through.
 * Throws when it isn't a search result at all.
 */
export function readGuides(answer: unknown): Guide[] {
	const { results } = fieldsOf(answer);
	if (!Array.isArray(results)) throw new TypeError('Not a search result');
	return results.flatMap(readGuide).slice(0, MOST_GUIDES);
}

/** Asks iFixit for guides. Sends the search words and nothing else: no cookies, no address of our page. */
export async function findGuides(terms: string, stop: AbortSignal, ask = fetch): Promise<Guide[]> {
	const response = await ask(ifixitGuideSearch(terms, MOST_GUIDES), {
		signal: AbortSignal.any([stop, AbortSignal.timeout(TIME_LIMIT_MS)]),
		credentials: 'omit',
		referrerPolicy: 'no-referrer'
	});
	if (!response.ok) throw new Error(`iFixit answered ${response.status}`);
	return readGuides(await response.json());
}
