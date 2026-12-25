import { expect, it } from 'vitest';
import { GuideSearch } from './guide-search.svelte.ts';
import type { Guide } from './ifixit.ts';

const guide = (title: string): Guide => ({
	title,
	url: 'https://www.ifixit.com/x',
	image: null,
	difficulty: null
});

it('goes from searching to done, also when nothing is found', async () => {
	const search = new GuideSearch(async (terms) => (terms === 'fan' ? [guide('Fan')] : []));
	const running = search.search('fan');
	expect(search.state.step).toBe('searching');
	await running;
	expect(search.state).toEqual({ step: 'done', guides: [guide('Fan')] });
	await search.search('nothing');
	expect(search.state).toEqual({ step: 'done', guides: [] });
});

it('says when it failed', async () => {
	const search = new GuideSearch(() => Promise.reject(new Error('offline')));
	await search.search('fan');
	expect([search.state.step, search.terms]).toEqual(['failed', 'fan']);
});

it('ignores the answer to an older search', async () => {
	const answers = new Map<string, (guides: Guide[]) => void>();
	const search = new GuideSearch((terms) => new Promise((resolve) => void answers.set(terms, resolve)));
	const first = search.search('old');
	const second = search.search('new');
	answers.get('new')?.([guide('New')]);
	await second;
	answers.get('old')?.([guide('Old')]);
	await first;
	expect(search.state).toEqual({ step: 'done', guides: [guide('New')] });
});
