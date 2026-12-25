import { findGuides, type Guide } from './ifixit.ts';

export type SearchState =
	| { step: 'idle' | 'searching' | 'failed' }
	/** An empty list means iFixit has nothing for these words. */
	| { step: 'done'; guides: Guide[] };

/** One search box on iFixit. A new search replaces the one that is still running. */
export class GuideSearch {
	state = $state.raw<SearchState>({ step: 'idle' });
	/** The words of the last search, also used for YouTube. */
	terms = $state('');
	#find: typeof findGuides;
	#stop: AbortController | null = null;

	constructor(find = findGuides) {
		this.#find = find;
	}

	async search(terms: string) {
		this.stop();
		const stop = (this.#stop = new AbortController());
		this.terms = terms;
		this.state = { step: 'searching' };
		try {
			const guides = await this.#find(terms, stop.signal);
			if (!stop.signal.aborted) this.state = { step: 'done', guides };
		} catch {
			if (!stop.signal.aborted) this.state = { step: 'failed' };
		}
	}

	stop() {
		this.#stop?.abort();
	}
}
