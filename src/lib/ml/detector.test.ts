import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createDetector } from './detector.ts';
import { loadEngine } from './engine.ts';

vi.mock('./engine.ts', () => ({ loadEngine: vi.fn() }));

const rows = new Float32Array([1, 2, 3, 4, 0.5, 0]);
let tensors: FakeTensor[] = [];
class FakeTensor {
	dispose = vi.fn();
	constructor(
		readonly type: string,
		readonly data: Float32Array
	) {
		tensors.push(this);
	}
	getData = async () => this.data;
}

const session = {
	inputNames: ['images'],
	outputNames: ['output0'],
	run: vi.fn(),
	release: vi.fn(async () => undefined)
};
const create = vi.fn(async () => session);

beforeEach(() => {
	tensors = [];
	vi.clearAllMocks();
	session.run.mockImplementation(async () => ({ output0: new FakeTensor('float32', rows) }));
	const engine = { env: { wasm: {} }, Tensor: FakeTensor, InferenceSession: { create } };
	vi.mocked(loadEngine).mockResolvedValue(engine as unknown as Awaited<ReturnType<typeof loadEngine>>);
});

const allDisposedOnce = () => tensors.every(({ dispose }) => dispose.mock.calls.length === 1);

describe('createDetector', () => {
	it('returns the rows and frees input and output', async () => {
		const detector = await createDetector('webgpu', new Uint8Array());
		expect(await detector.run(new Float32Array(1))).toEqual(rows);
		expect(tensors).toHaveLength(2);
		expect(allDisposedOnce()).toBe(true);
	});

	it('frees the input when the run fails', async () => {
		session.run.mockRejectedValue(new Error('device lost'));
		const detector = await createDetector('webgpu', new Uint8Array());
		await expect(detector.run(new Float32Array(1))).rejects.toThrow('device lost');
		expect(tensors).toHaveLength(1);
		expect(allDisposedOnce()).toBe(true);
	});

	it('frees everything when the output can’t be read', async () => {
		session.run.mockImplementation(async () => {
			const output = new FakeTensor('float32', rows);
			output.getData = () => Promise.reject(new Error('mapping failed'));
			return { output0: output, another: new FakeTensor('float32', rows) };
		});
		const detector = await createDetector('webgpu', new Uint8Array());
		await expect(detector.run(new Float32Array(1))).rejects.toThrow('mapping failed');
		expect(tensors).toHaveLength(3);
		expect(allDisposedOnce()).toBe(true);
	});

	it('releases the session', async () => {
		await (await createDetector('wasm', new Uint8Array())).release();
		const options = expect.objectContaining({ executionProviders: ['wasm'] });
		expect(create).toHaveBeenCalledWith(expect.anything(), options);
		expect(session.release).toHaveBeenCalledOnce();
	});
});
