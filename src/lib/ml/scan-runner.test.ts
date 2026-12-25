import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ScanError, type ModelSpec } from '#lib/contracts/scanner.ts';
import { createDetector } from './detector.ts';
import { downloadModel } from './download.ts';
import { readStoredModel, storeModel } from './model-cache.ts';
import { readPhotoPixels } from './photo-pixels.ts';
import { ScanRunner } from './scan-runner.ts';

vi.mock('./detector.ts');
vi.mock('./download.ts');
vi.mock('./model-cache.ts');
vi.mock('./photo-pixels.ts');

const spec = (id: string): ModelSpec => ({ id, sha256: id, url: '', bytes: 1, labels: ['battery', 'fan'] });
const events: string[] = [];
const photo = new Blob();

beforeEach(() => {
	events.length = 0;
	vi.resetAllMocks();
	vi.mocked(readPhotoPixels).mockResolvedValue({
		pixels: new Uint8ClampedArray(4),
		place: { left: 0, top: 160, width: 1280, height: 960 },
		photoSize: { width: 1600, height: 1200 }
	});
	vi.mocked(readStoredModel).mockResolvedValue(new Uint8Array(1));
	vi.mocked(downloadModel).mockResolvedValue(new Uint8Array(1));
	vi.mocked(createDetector).mockImplementation(async (backend) => {
		events.push(`create ${backend}`);
		return {
			run: async () => new Float32Array([0, 160, 640, 640, 0.4, 0, 0, 160, 640, 650, 0.6, 1]),
			release: async () => void events.push('release')
		};
	});
});

const scan = (runner: ScanRunner, model = spec('laptop'), signal = new AbortController().signal) =>
	runner.scan({ photo, model, signal, backend: 'wasm', onProgress: ({ stage }) => events.push(stage) });

describe('ScanRunner', () => {
	it('returns named parts without duplicates', async () => {
		const result = await scan(new ScanRunner());
		expect(result).toMatchObject({ backend: 'wasm', photoSize: { width: 1600, height: 1200 } });
		expect(result.detections.map(({ label }) => label)).toEqual(['fan']);
	});

	it('keeps the model loaded for the next scan', async () => {
		const runner = new ScanRunner();
		await scan(runner);
		await scan(runner);
		expect(events).toEqual(['preparing', 'create wasm', 'scanning', 'scanning']);
	});

	it('releases the old model before it loads another one', async () => {
		const runner = new ScanRunner();
		await scan(runner);
		await scan(runner, spec('router'));
		expect(events.slice(3)).toEqual(['preparing', 'release', 'create wasm', 'scanning']);
	});

	it('downloads and keeps a model it doesn’t have', async () => {
		vi.mocked(readStoredModel).mockResolvedValue(null);
		await scan(new ScanRunner());
		expect(storeModel).toHaveBeenCalledOnce();
	});

	it('downloads nothing for a file that isn’t a photo', async () => {
		vi.mocked(readPhotoPixels).mockRejectedValue(new ScanError('unreadable-photo'));
		await expect(scan(new ScanRunner())).rejects.toMatchObject({ code: 'unreadable-photo' });
		expect(readStoredModel).not.toHaveBeenCalled();
	});

	it('doesn’t start the engine for a scan that was cancelled', async () => {
		const reason = new Error('cancelled');
		await expect(scan(new ScanRunner(), undefined, AbortSignal.abort(reason))).rejects.toBe(reason);
		expect(events).toEqual([]);
	});
});
