import { describe, expect, it, vi } from 'vitest';
import { ScanError, type Scanner, type ScanRequest, type ScanResult } from '#lib/contracts/scanner.ts';
import { MODELS } from '#lib/data/models.ts';
import { ScanRun } from './scan-run.svelte.ts';
import { makePhoto } from './testing.ts';

const model = MODELS.laptop;
const file = new Blob(['file']);
const RESULT: ScanResult = {
	detections: [{ label: 'fan', score: 0.9, box: [0, 0, 1, 1] }],
	photoSize: { width: 1600, height: 1200 },
	backend: 'wasm',
	milliseconds: 1
};

function setUp(scan: (request: ScanRequest) => Promise<ScanResult>, openPhoto = async () => makePhoto()) {
	const scanner: Scanner = { isDownloaded: async () => true, scan: vi.fn(scan), dispose: vi.fn() };
	const free = vi.fn();
	return { run: new ScanRun(openPhoto, () => scanner, free), scanner, free };
}

describe('ScanRun', () => {
	it('returns what was found and stays busy until the next screen opens', async () => {
		const { run, free } = setUp(async ({ onProgress }) => {
			onProgress?.({ stage: 'scanning' });
			return RESULT;
		});
		expect(await run.start(file, model)).toEqual(RESULT.detections);
		expect([run.running, run.error, run.progress]).toEqual([true, null, { stage: 'scanning' }]);
		expect(run.photo).not.toBeNull();
		expect(free).toHaveBeenCalledOnce();
	});

	it('asks for another photo when this one cannot be opened', async () => {
		const { run, scanner } = setUp(
			async () => RESULT,
			() => Promise.reject(new Error('not a photo'))
		);
		expect(await run.start(file, model)).toBeNull();
		expect([run.running, run.error, run.photo]).toEqual([false, 'unreadable-photo', null]);
		expect(scanner.scan).not.toHaveBeenCalled();
	});

	it('keeps the photo after other failures, so that it can be scanned again', async () => {
		let works = false;
		const { run } = setUp(async () => {
			if (works) return RESULT;
			throw new ScanError('download-failed');
		});
		await run.start(file, model);
		expect([run.running, run.error]).toEqual([false, 'download-failed']);
		works = true;
		expect(await run.retry(model)).toEqual(RESULT.detections);
		expect(run.error).toBeNull();
	});

	it('calls anything unexpected a stopped scanner', async () => {
		const { run, free } = setUp(() => Promise.reject(new TypeError('?')));
		await run.start(file, model);
		expect(run.error).toBe('engine-failed');
		expect(free).toHaveBeenCalledOnce();
	});

	it('stops without an error when cancelled, and keeps the scanner for the next photo', async () => {
		const { run, free } = setUp(
			({ signal }) =>
				new Promise((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))
		);
		const scanning = run.start(file, model);
		await vi.waitFor(() => expect(run.photo).not.toBeNull());
		run.cancel();
		expect(await scanning).toBeNull();
		expect([run.running, run.error, run.photo]).toEqual([false, null, null]);
		expect(free).not.toHaveBeenCalled();
	});
});
