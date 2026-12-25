import { describe, expect, it, vi } from 'vitest';
import { ScanError, type Scanner, type ScanRequest, type ScanResult } from '#lib/contracts/scanner.ts';
import { MODELS } from '#lib/data/models.ts';
import { ScanAttempt } from './scan-attempt.svelte.ts';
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
	const hasNewVersion = vi.fn(async () => false);
	const attempt = new ScanAttempt({ openPhoto, getScanner: () => scanner, freeScanner: free, hasNewVersion });
	return { attempt, scanner, free, hasNewVersion };
}

describe('ScanAttempt', () => {
	it('returns what was found and stays busy until the next screen opens', async () => {
		const { attempt, free } = setUp(async ({ onProgress }) => {
			onProgress?.({ stage: 'scanning' });
			return RESULT;
		});
		expect(await attempt.start(file, model)).toEqual(RESULT.detections);
		expect([attempt.running, attempt.error, attempt.progress]).toEqual([true, null, { stage: 'scanning' }]);
		expect(attempt.photo).not.toBeNull();
		expect(free).toHaveBeenCalledOnce();
	});

	it('asks for another photo when this one cannot be opened', async () => {
		const { attempt, scanner } = setUp(
			async () => RESULT,
			() => Promise.reject(new Error('not a photo'))
		);
		expect(await attempt.start(file, model)).toBeNull();
		expect([attempt.running, attempt.error, attempt.photo]).toEqual([false, 'unreadable-photo', null]);
		expect(scanner.scan).not.toHaveBeenCalled();
	});

	it('keeps the photo after other failures, so that it can be scanned again', async () => {
		let works = false;
		const { attempt } = setUp(async () => {
			if (works) return RESULT;
			throw new ScanError('download-failed');
		});
		await attempt.start(file, model);
		expect([attempt.running, attempt.error]).toEqual([false, 'download-failed']);
		works = true;
		expect(await attempt.retry(model)).toEqual(RESULT.detections);
		expect(attempt.error).toBeNull();
	});

	it('blames a new version instead of the connection when there is one', async () => {
		const { attempt, hasNewVersion } = setUp(() => Promise.reject(new ScanError('download-failed')));
		hasNewVersion.mockResolvedValue(true);
		await attempt.start(file, model);
		expect([attempt.running, attempt.error]).toEqual([false, 'new-version']);
	});

	it('calls anything unexpected a stopped scanner', async () => {
		const { attempt, free } = setUp(() => Promise.reject(new TypeError('?')));
		await attempt.start(file, model);
		expect(attempt.error).toBe('engine-failed');
		expect(free).toHaveBeenCalledOnce();
	});

	it('stops without an error when cancelled, and keeps the scanner for the next photo', async () => {
		const { attempt, free } = setUp(
			({ signal }) =>
				new Promise((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))
		);
		const scanning = attempt.start(file, model);
		await vi.waitFor(() => expect(attempt.photo).not.toBeNull());
		attempt.cancel();
		expect(await scanning).toBeNull();
		expect([attempt.running, attempt.error, attempt.photo]).toEqual([false, null, null]);
		expect(free).not.toHaveBeenCalled();
	});
});
