import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ModelSpec } from '#lib/contracts/scanner.ts';
import { isModelStored, readStoredModel, storeModel } from './model-cache.ts';

const bytes = new Uint8Array([1, 2, 3]);
const sha256 = Buffer.from(await crypto.subtle.digest('SHA-256', bytes)).toString('hex');
const spec = (id: string, sha256: string): ModelSpec => ({
	id,
	sha256,
	url: '',
	bytes: bytes.length,
	labels: []
});
const model = spec('laptop', sha256);

/** The few parts of Cache Storage the scanner uses. */
class FakeCache {
	entries = new Map<string, Response>();
	keys = async () => [...this.entries.keys()].map((url) => new Request(url));
	match = async (url: string) => this.entries.get(url)?.clone();
	delete = async ({ url }: Request) => this.entries.delete(url);
	put = async (url: string, response: Response) => void this.entries.set(url, response);
}

let cache: FakeCache;
beforeEach(() => {
	cache = new FakeCache();
	vi.stubGlobal('location', { origin: 'https://example.org' });
	vi.stubGlobal('caches', { open: async () => cache });
});
afterEach(() => vi.unstubAllGlobals());

describe('model cache', () => {
	it('gives back what was stored', async () => {
		expect(await isModelStored(model)).toBe(false);
		expect(await readStoredModel(model)).toBeNull();
		await storeModel(model, bytes);
		expect(await isModelStored(model)).toBe(true);
		expect(await readStoredModel(model)).toEqual(bytes);
	});

	it('replaces the old version of a model and leaves other models alone', async () => {
		const old = spec('laptop', 'old');
		const other = spec('router', 'other');
		await storeModel(old, bytes);
		await storeModel(other, bytes);
		await storeModel(model, bytes);
		expect(await Promise.all([old, other, model].map(isModelStored))).toEqual([false, true, true]);
	});

	it.each([
		['too short', bytes.slice(1)],
		['damaged but of the right size', bytes.map((value) => value ^ 1)]
	])('ignores a stored file that is %s, and replaces it', async (_, damaged) => {
		await storeModel(model, damaged);
		expect(await readStoredModel(model)).toBeNull();
		await storeModel(model, bytes);
		expect(await readStoredModel(model)).toEqual(bytes);
	});

	it.each([
		['is missing', () => vi.stubGlobal('caches', undefined)],
		[
			'is not allowed',
			() => vi.stubGlobal('caches', { open: () => Promise.reject(new Error('SecurityError')) })
		],
		['is full', () => (cache.put = () => Promise.reject(new Error('QuotaExceededError')))]
	])('goes on without storing when Cache Storage %s', async (_, prepare) => {
		prepare();
		await expect(storeModel(model, bytes)).resolves.toBeUndefined();
		expect(await isModelStored(model)).toBe(false);
		expect(await readStoredModel(model)).toBeNull();
	});
});
