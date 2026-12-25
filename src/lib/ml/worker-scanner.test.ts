import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ModelSpec, ScanResult } from '#lib/contracts/scanner.ts';
import type { FromWorker, ToWorker } from './messages.ts';
import { WorkerScanner } from './worker-scanner.ts';

const model: ModelSpec = { id: 'laptop', sha256: 'abc', url: '', bytes: 1, labels: [] };
const photo = new Blob();
const result: ScanResult = {
	detections: [],
	photoSize: { width: 1, height: 1 },
	backend: 'wasm',
	milliseconds: 1
};

let workers: FakeWorker[] = [];
class FakeWorker extends EventTarget {
	sent: ToWorker[] = [];
	terminate = vi.fn();
	constructor() {
		super();
		workers.push(this);
	}
	postMessage = (message: ToWorker) => void this.sent.push(message);
	answer = (data: FromWorker) => this.dispatchEvent(new MessageEvent('message', { data }));
	fail = (backend: 'webgpu' | 'wasm', id = 1) =>
		this.answer({ type: 'failed', id, code: 'engine-failed', reason: 'device lost', backend });
}
class FakeErrorEvent extends Event {
	readonly message = 'crashed';
}

beforeEach(() => {
	workers = [];
	vi.stubGlobal('Worker', FakeWorker);
	vi.stubGlobal('ErrorEvent', FakeErrorEvent);
});
afterEach(() => vi.unstubAllGlobals());
const worker = (index = 0) => workers[index] as FakeWorker;

describe('WorkerScanner', () => {
	it('starts its worker at the first scan and keeps it', async () => {
		const scanner = new WorkerScanner();
		expect(workers).toHaveLength(0);
		const onProgress = vi.fn();
		const scan = scanner.scan({ photo, model, onProgress });
		worker().answer({ type: 'progress', id: 1, progress: { stage: 'scanning' } });
		worker().answer({ type: 'done', id: 1, result });
		expect(await scan).toBe(result);
		expect(onProgress).toHaveBeenCalledWith({ stage: 'scanning' });
		expect(await scanner.isDownloaded(model)).toBe(true);
		void scanner.scan({ photo, model });
		expect(workers).toHaveLength(1);
	});

	it('finishes the same scan on the processor when the graphics card fails, and stays there', async () => {
		const scanner = new WorkerScanner();
		const first = scanner.scan({ photo, model });
		const second = scanner.scan({ photo, model });
		worker().fail('webgpu');
		expect(worker().terminate).toHaveBeenCalledOnce();
		expect(worker(1).sent).toMatchObject([
			{ id: 1, backend: 'wasm' },
			{ id: 2, backend: 'wasm' }
		]);
		worker(1).answer({ type: 'done', id: 1, result });
		worker(1).answer({ type: 'done', id: 2, result });
		expect(await Promise.all([first, second])).toEqual([result, result]);
		void scanner.scan({ photo, model });
		expect(worker(1).sent.at(-1)).toMatchObject({ backend: 'wasm' });
	});

	it('tells the next scanner that the graphics card failed', () => {
		const notes = { graphicsCardFailed: false };
		const first = new WorkerScanner(notes);
		first.scan({ photo, model }).catch(() => {});
		worker().fail('webgpu');
		first.dispose();
		void new WorkerScanner(notes).scan({ photo, model });
		expect(worker(2).sent).toMatchObject([{ type: 'scan', backend: 'wasm' }]);
	});

	it('reports a failure on the processor and starts fresh for the scans that wait', async () => {
		const scanner = new WorkerScanner();
		const first = scanner.scan({ photo, model });
		const second = scanner.scan({ photo, model });
		worker().fail('wasm');
		await expect(first).rejects.toMatchObject({ code: 'engine-failed' });
		worker(1).answer({ type: 'done', id: 2, result });
		expect(await second).toBe(result);
	});

	it('goes on with the same worker after a file that isn’t a photo', async () => {
		const scan = new WorkerScanner().scan({ photo, model });
		worker().answer({ type: 'failed', id: 1, code: 'unreadable-photo', reason: '', backend: null });
		await expect(scan).rejects.toMatchObject({ code: 'unreadable-photo' });
		expect(worker().terminate).not.toHaveBeenCalled();
	});

	it('tells a worker that didn’t load from one that crashed', async () => {
		const offline = new WorkerScanner().scan({ photo, model });
		worker().dispatchEvent(new Event('error'));
		await expect(offline).rejects.toMatchObject({ code: 'download-failed' });
		const crashed = new WorkerScanner().scan({ photo, model });
		worker(1).dispatchEvent(new FakeErrorEvent('error'));
		worker(2).dispatchEvent(new FakeErrorEvent('error'));
		await expect(crashed).rejects.toMatchObject({ code: 'engine-failed' });
	});

	it('rejects at once when aborted, tells the worker, and ignores its late answer', async () => {
		const scanner = new WorkerScanner();
		const controller = new AbortController();
		const reason = new Error('cancelled');
		const scan = scanner.scan({ photo, model, signal: controller.signal });
		controller.abort(reason);
		await expect(scan).rejects.toBe(reason);
		expect(worker().sent.at(-1)).toEqual({ type: 'cancel', id: 1 });
		worker().answer({ type: 'done', id: 1, result });
		const next = scanner.scan({ photo, model });
		worker().answer({ type: 'done', id: 2, result });
		expect(await next).toBe(result);
	});

	it('starts nothing for a signal that is already aborted', async () => {
		const reason = new Error('cancelled');
		const scan = new WorkerScanner().scan({ photo, model, signal: AbortSignal.abort(reason) });
		await expect(scan).rejects.toBe(reason);
		expect(workers).toHaveLength(0);
	});

	it('ends its worker and all scans when disposed', async () => {
		const scanner = new WorkerScanner();
		const scan = scanner.scan({ photo, model });
		scanner.dispose();
		expect(worker().terminate).toHaveBeenCalledOnce();
		await expect(scan).rejects.toMatchObject({ code: 'engine-failed' });
		await expect(scanner.scan({ photo, model })).rejects.toMatchObject({ code: 'engine-failed' });
		expect(workers).toHaveLength(1);
	});
});
