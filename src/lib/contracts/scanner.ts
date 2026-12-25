import type { Box, PartLabel, Size } from './part.ts';

export interface ModelSpec {
	id: string;
	url: string;
	bytes: number;
	sha256: string;
	/** Class names, in the order of the model's class numbers. */
	labels: readonly PartLabel[];
}

export interface Detection {
	label: PartLabel;
	score: number;
	box: Box;
}

export type ScanBackend = 'webgpu' | 'wasm';

export type ScanProgress =
	| { stage: 'downloading'; loadedBytes: number; totalBytes: number }
	/** Model is on the device; the engine is starting. */
	| { stage: 'preparing' }
	| { stage: 'scanning' };

export interface ScanRequest {
	photo: Blob;
	model: ModelSpec;
	onProgress?: (progress: ScanProgress) => void;
	/** Aborting rejects with the signal's reason. */
	signal?: AbortSignal;
}

export interface ScanResult {
	/** Best score first, overlapping duplicates removed. */
	detections: Detection[];
	photoSize: Size;
	backend: ScanBackend;
	/** Time spent finding parts, without download and start-up. */
	milliseconds: number;
}

export interface Scanner {
	/** True when a scan with this model needs no download. */
	isDownloaded(model: ModelSpec): Promise<boolean>;
	/** Rejects with a ScanError, or with the signal's reason when aborted. */
	scan(request: ScanRequest): Promise<ScanResult>;
	/** Frees the worker, the model and all graphics memory. The scanner can't be used afterwards. */
	dispose(): void;
}

export type ScanErrorCode = 'download-failed' | 'unreadable-photo' | 'out-of-memory' | 'engine-failed';

export class ScanError extends Error {
	override readonly name = 'ScanError';

	constructor(
		readonly code: ScanErrorCode,
		options?: ErrorOptions
	) {
		super(code, options);
	}
}
