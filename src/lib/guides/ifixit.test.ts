import { describe, expect, it, vi } from 'vitest';
import { findGuides, readGuides } from './ifixit.ts';

const guide = {
	title: 'Acer Aspire 5 Battery Replacement',
	url: 'https://www.ifixit.com/Guide/x/1',
	image: {
		medium: 'https://guide-images.cdn.ifixit.com/medium',
		standard: 'https://guide-images.cdn.ifixit.com/s'
	},
	difficulty: 'Moderate'
};

describe('readGuides', () => {
	it('reads title, link, picture and difficulty', () => {
		expect(readGuides({ results: [guide] })).toEqual([{ ...guide, image: guide.image.standard }]);
	});

	it('lets only links to iFixit and https pictures through', () => {
		const bad = [
			'javascript:alert(1)',
			'http://www.ifixit.com/Guide/1',
			'https://www.ifixit.com.example.org/',
			'https://example.org/https://www.ifixit.com/',
			7,
			null
		];
		expect(readGuides({ results: bad.map((url) => ({ ...guide, url })) })).toEqual([]);
		const [plain] = readGuides({
			results: [{ ...guide, image: { standard: 'http://x', medium: 'data:x' } }]
		});
		expect(plain?.image).toBeNull();
	});

	it('skips entries without a title and copes with missing fields', () => {
		const results = [null, 'text', { url: guide.url }, { title: 'A', url: guide.url }];
		expect(readGuides({ results })).toEqual([{ title: 'A', url: guide.url, image: null, difficulty: null }]);
	});

	it('refuses anything that is not a search result', () => {
		for (const answer of [null, 'busy', [], {}, { results: 'none' }])
			expect(() => readGuides(answer)).toThrow();
	});
});

describe('findGuides', () => {
	const never = new AbortController().signal;
	const answering = (body: unknown, status = 200) =>
		vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));

	it('sends the search words and nothing else', async () => {
		const ask = answering({ results: [guide] });
		expect(await findGuides('Acer Aspire 5 battery', never, ask)).toHaveLength(1);
		const [address, options] = ask.mock.calls[0] ?? [];
		expect(address).toBe(
			'https://www.ifixit.com/api/2.0/search/Acer%20Aspire%205%20battery?filter=guide&limit=6'
		);
		expect(options).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
		expect(options).not.toHaveProperty('body');
	});

	it('fails when iFixit does', async () => {
		await expect(findGuides('fan', never, answering({}, 500))).rejects.toThrow('500');
	});

	it('gives up after 8 seconds', async () => {
		const limit = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort('too slow'));
		const slow = vi.fn<typeof fetch>(async (_, options) => {
			options?.signal?.throwIfAborted();
			return new Response('{}');
		});
		await expect(findGuides('fan', never, slow)).rejects.toBe('too slow');
		expect(limit).toHaveBeenCalledWith(8000);
		limit.mockRestore();
	});
});
