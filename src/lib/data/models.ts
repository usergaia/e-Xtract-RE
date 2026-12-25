import type { ModelSpec } from '#lib/contracts/scanner.ts';
import type { DeviceId } from '#lib/contracts/part.ts';

/**
 * The public model files, locked to one version: a new upload changes nothing until this line and the
 * sizes and hashes below are updated together.
 */
const PUBLISHED_MODELS =
	'https://huggingface.co/usergaia/extract-models/resolve/7157739f42e9d04f78051d40213afadd92083483';

/** Development and tests read the copies in static/models, so they don't download 100 MB each time. */
const MODEL_BASE_URL = import.meta.env.MODE === 'production' ? PUBLISHED_MODELS : '/models';

/** The engine itself, as sent to the browser (compressed). Comes on top of the first model download. */
export const ENGINE_DOWNLOAD_BYTES = 4_500_000;

const spec = (
	id: string,
	file: string,
	bytes: number,
	sha256: string,
	labels: ModelSpec['labels']
): ModelSpec => ({
	id,
	url: `${MODEL_BASE_URL}/${file}`,
	bytes,
	sha256,
	labels
});

/** One detection model per device. `labels` is in the order of the model's class numbers. */
export const MODELS: Record<DeviceId, ModelSpec> = {
	smartphone: spec(
		'smartphone',
		'smartphone.fp16.onnx',
		19664255,
		'18d7dcbd4f141dec707814104461dbacc5108df465022e08018b7b7543868c4f',
		['Speaker', 'battery', 'board', 'camera', 'charging-port', 'rvib', 'svib']
	),
	laptop: spec(
		'laptop',
		'laptop.fp16.onnx',
		19668213,
		'cd2405e30a06c98c279d888f9debdc1f2ae9cfaabf7f1ff45f7940e474f4624a',
		[
			'battery',
			'fan',
			'hard-drive',
			'keyboard',
			'ram',
			'ram-covered',
			'screw',
			'ssd-covered',
			'ssd-nvme',
			'ssd-sata',
			'wifi-card',
			'wifi-card-covered'
		]
	),
	telecom: spec(
		'router',
		'router.fp16.onnx',
		19661872,
		'5adc310fb256fb13d4eed0c8cb24952a0a27189c99f5bc73bd5b681d495ad884',
		['antenna', 'phone-board', 'phone-speaker', 'router-board']
	),
	computer: spec(
		'computer',
		'computer.fp16.onnx',
		40945406,
		'64d6ab3b63f42b8886e7ddb19fa675945511c913e66e5e2d0a18e887a0e44773',
		['HDD', 'SSD', 'SSD-sata', 'case', 'cmos', 'cooler', 'cpu', 'fan', 'gpu', 'mboard', 'psu', 'ram']
	)
};
