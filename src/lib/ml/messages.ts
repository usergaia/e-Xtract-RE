import type {
	ModelSpec,
	ScanBackend,
	ScanErrorCode,
	ScanProgress,
	ScanResult
} from '#lib/contracts/scanner.ts';

/** What the page and the scanner's worker say to each other. `id` tells scans apart. */
export type ToWorker =
	| { type: 'scan'; id: number; photo: Blob; model: ModelSpec; backend: ScanBackend | null }
	| { type: 'cancel'; id: number };

export type FromWorker =
	| { type: 'progress'; id: number; progress: ScanProgress }
	| { type: 'done'; id: number; result: ScanResult }
	| { type: 'failed'; id: number; code: ScanErrorCode; reason: string; backend: ScanBackend | null };
