import {
	ScanError,
	type ModelSpec,
	type ScanBackend,
	type ScanErrorCode,
	type Scanner,
	type ScanRequest,
	type ScanResult
} from '#lib/contracts/scanner.ts';
import type { FromWorker, ToWorker } from './messages.ts';
import { isModelStored } from './model-cache.ts';

interface Job extends ScanRequest {
	resolve: (result: ScanResult) => void;
	reject: (reason: unknown) => void;
	onAbort: () => void;
}

/** What one scanner finds out about this device, for the ones that come after it. */
export interface DeviceNotes {
	/** From then on, scans use the processor. */
	graphicsCardFailed: boolean;
}

/** The page's side of the scanner: starts the worker at the first scan and starts a new one if it breaks. */
export class WorkerScanner implements Scanner {
	#worker: Worker | null = null;
	#notes: DeviceNotes;
	/** The model the worker has loaded; it can scan without a download even if the browser kept nothing. */
	#loadedModel: string | null = null;
	#jobs = new Map<number, Job>();
	#lastId = 0;
	#disposed = false;

	constructor(notes: DeviceNotes = { graphicsCardFailed: false }) {
		this.#notes = notes;
	}

	async isDownloaded(model: ModelSpec) {
		return this.#loadedModel === model.sha256 || (await isModelStored(model));
	}

	scan(request: ScanRequest): Promise<ScanResult> {
		return new Promise((resolve, reject) => {
			request.signal?.throwIfAborted();
			if (this.#disposed) throw new ScanError('engine-failed', { cause: 'The scanner was disposed' });
			const id = ++this.#lastId;
			const onAbort = () => {
				this.#finish(id)?.reject(request.signal?.reason);
				this.#loadedModel = null; // The worker may already be changing models.
				this.#worker?.postMessage({ type: 'cancel', id } satisfies ToWorker);
			};
			request.signal?.addEventListener('abort', onAbort);
			const job = { ...request, resolve, reject, onAbort };
			this.#jobs.set(id, job);
			this.#send(id, job);
		});
	}

	dispose() {
		this.#disposed = true;
		this.#stopWorker();
		for (const id of [...this.#jobs.keys()]) this.#reject(id, 'engine-failed', 'The scanner was disposed');
	}

	#send(id: number, { photo, model }: Job) {
		this.#worker ??= this.#startWorker();
		const backend: ScanBackend | null = this.#notes.graphicsCardFailed ? 'wasm' : null;
		this.#worker.postMessage({ type: 'scan', id, photo, model, backend } satisfies ToWorker);
	}

	#startWorker() {
		const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'scanner' });
		worker.addEventListener('message', ({ data }: MessageEvent<FromWorker>) => this.#receive(data));
		worker.addEventListener('error', (event) => {
			// Browsers send a plain Event when the worker's file didn't load, and an ErrorEvent when it crashed.
			const crashed = event instanceof ErrorEvent;
			const [id = 0] = this.#jobs.keys();
			this.#recover(id, crashed ? 'engine-failed' : 'download-failed', event.message, crashed);
		});
		return worker;
	}

	#receive(message: FromWorker) {
		const { id } = message;
		if (message.type === 'progress') return this.#jobs.get(id)?.onProgress?.(message.progress);
		if (message.type === 'failed') {
			if (message.code === 'unreadable-photo') return this.#reject(id, message.code, message.reason);
			const engineBroke = message.code !== 'download-failed' && message.backend === 'webgpu';
			return this.#recover(id, message.code, message.reason, engineBroke);
		}
		const job = this.#finish(id);
		this.#loadedModel = job?.model.sha256 ?? this.#loadedModel;
		job?.resolve(message.result);
	}

	/**
	 * After a failure, a new worker starts with clean memory. If the graphics card may be the reason, the
	 * same scan runs again on the processor; scans that were waiting go on in any case.
	 */
	#recover(id: number, code: ScanErrorCode, reason: string, tryProcessor: boolean) {
		this.#stopWorker();
		if (tryProcessor && !this.#notes.graphicsCardFailed) this.#notes.graphicsCardFailed = true;
		else this.#reject(id, code, reason);
		for (const [waiting, job] of this.#jobs) this.#send(waiting, job);
	}

	#stopWorker() {
		this.#worker?.terminate();
		this.#worker = null;
		this.#loadedModel = null;
	}

	#reject(id: number, code: ScanErrorCode, cause: string) {
		this.#finish(id)?.reject(new ScanError(code, { cause }));
	}

	#finish(id: number) {
		const job = this.#jobs.get(id);
		job?.signal?.removeEventListener('abort', job.onAbort);
		this.#jobs.delete(id);
		return job;
	}
}
