import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ModelSpec } from '#lib/contracts/scanner.ts';
import { downloadModel } from './download.ts';

const CHUNKS = 1000;
const content = new Uint8Array(CHUNKS * 10).map((_, index) => index);
const model: ModelSpec = {
	id: 'test',
	url: 'https://example.org/test.onnx',
	bytes: content.length,
	sha256: Buffer.from(await crypto.subtle.digest('SHA-256', content)).toString('hex'),
	labels: []
};

const inChunks = (bytes: Uint8Array, count = CHUNKS) =>
	new ReadableStream<Uint8Array>({
		start(controller) {
			const size = bytes.length / count;
			for (let index = 0; index < count; index++)
				controller.enqueue(bytes.slice(index * size, (index + 1) * size));
			controller.close();
		}
	});
const answer = (body: BodyInit, status = 200) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })));
const download = (signal = new AbortController().signal, onProgress = vi.fn()) =>
	downloadModel(model, onProgress, signal);

afterEach(() => vi.unstubAllGlobals());

describe('downloadModel', () => {
	it('returns the file and skips the normal HTTP cache', async () => {
		answer(inChunks(content));
		expect(await download()).toEqual(content);
		expect(fetch).toHaveBeenCalledWith(model.url, expect.objectContaining({ cache: 'no-store' }));
	});

	it('reports progress from nothing to everything, but not for every chunk', async () => {
		answer(inChunks(content));
		const onProgress = vi.fn();
		await download(undefined, onProgress);
		const reported = onProgress.mock.calls.map(([loaded]) => loaded as number);
		expect(reported[0]).toBe(0);
		expect(reported.at(-1)).toBe(content.length);
		expect(reported).toEqual(reported.toSorted((a, b) => a - b));
		expect(reported.length).toBeLessThanOrEqual(101);
	});

	it.each([
		['another checksum', () => answer(content.map((value) => value ^ 1))],
		['a file that is too small', () => answer(content.slice(1))],
		['a file that is too large', () => answer(new Uint8Array(content.length + 1))],
		['an error page', () => answer('Not found', 404)],
		[
			'no connection',
			() => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
		]
	])('fails on %s', async (_, prepare) => {
		prepare();
		await expect(download()).rejects.toMatchObject({ name: 'ScanError', code: 'download-failed' });
	});

	it('rejects with the reason when aborted', async () => {
		const controller = new AbortController();
		const reason = new Error('cancelled');
		vi.stubGlobal('fetch', async (_: string, { signal }: RequestInit) => {
			controller.abort(reason);
			throw signal?.reason;
		});
		await expect(download(controller.signal)).rejects.toBe(reason);
	});
});
