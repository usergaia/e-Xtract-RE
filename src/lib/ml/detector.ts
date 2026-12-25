import type { InferenceSession } from 'onnxruntime-web';
import type { ScanBackend } from '#lib/contracts/scanner.ts';
import { threadCount } from './backend.ts';
import { loadEngine } from './engine.ts';
import { INPUT_CHANNELS, INPUT_SIZE } from './letterbox.ts';

/** ONNX Runtime's number for "errors only". Its warnings about normal things would fill the console in red. */
const ERRORS_ONLY = 3;
const INPUT_SHAPE = [1, INPUT_CHANNELS, INPUT_SIZE, INPUT_SIZE];

/** One model, loaded and ready. Holds a lot of memory until it is released. */
export interface Detector {
	/** Takes the input of letterbox.ts and returns the rows decode.ts reads. */
	run(input: Float32Array): Promise<Float32Array>;
	release(): Promise<void>;
}

export async function createDetector(backend: ScanBackend, model: Uint8Array): Promise<Detector> {
	const ort = await loadEngine(backend);
	ort.env.logLevel = 'error';
	if (backend === 'wasm') ort.env.wasm.numThreads = threadCount();
	const session = await ort.InferenceSession.create(model, {
		executionProviders: [backend],
		logSeverityLevel: ERRORS_ONLY // env.logLevel doesn't reach sessions
	});
	const [inputName = ''] = session.inputNames;
	const [outputName = ''] = session.outputNames;

	return {
		async run(input) {
			const tensor = new ort.Tensor('float32', input, INPUT_SHAPE);
			let outputs: InferenceSession.ReturnType = {};
			try {
				outputs = await session.run({ [inputName]: tensor });
				const rows = await outputs[outputName]?.getData();
				if (!(rows instanceof Float32Array)) throw new Error('The model gave no usable output');
				return rows.slice();
			} finally {
				tensor.dispose();
				for (const output of Object.values(outputs)) output.dispose();
			}
		},
		release: () => session.release()
	};
}
