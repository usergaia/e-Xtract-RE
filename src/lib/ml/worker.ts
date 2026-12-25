import type { ScanProgress } from '#lib/contracts/scanner.ts';
import { toScanError } from './errors.ts';
import type { FromWorker, ToWorker } from './messages.ts';
import { ScanRunner } from './scan-runner.ts';

/** The scanner's own thread, so that the page stays smooth. Scans wait for each other. */
const runner = new ScanRunner();
const running = new Map<number, AbortController>();
let queue = Promise.resolve();

const send = (message: FromWorker) => self.postMessage(message);

async function scan({ id, photo, model, backend }: Extract<ToWorker, { type: 'scan' }>, signal: AbortSignal) {
	try {
		signal.throwIfAborted();
		const onProgress = (progress: ScanProgress) => send({ type: 'progress', id, progress });
		send({ type: 'done', id, result: await runner.scan({ photo, model, backend, onProgress, signal }) });
	} catch (error) {
		// The page already knows about a scan it cancelled.
		if (signal.aborted && error === signal.reason) return;
		const { code, cause } = toScanError(error);
		send({ type: 'failed', id, code, reason: String(cause), backend: runner.backend });
	} finally {
		running.delete(id);
	}
}

self.addEventListener('message', ({ data }: MessageEvent<ToWorker>) => {
	if (data.type === 'cancel') return running.get(data.id)?.abort();
	const controller = new AbortController();
	running.set(data.id, controller);
	queue = queue.then(() => scan(data, controller.signal));
});
