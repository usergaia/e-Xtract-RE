import { afterEach, describe, expect, it, vi } from 'vitest';
import { chooseBackend, threadCount } from './backend.ts';

const withCard = (...features: string[]) =>
	vi.stubGlobal('navigator', { gpu: { requestAdapter: async () => ({ features: new Set(features) }) } });
const withJspi = () => vi.stubGlobal('WebAssembly', { Suspending: Object });

afterEach(() => vi.unstubAllGlobals());

describe('chooseBackend', () => {
	it('uses the graphics card when browser and card have what the engine needs', async () => {
		withJspi();
		withCard('shader-f16');
		expect(await chooseBackend()).toBe('webgpu');
	});

	it.each([
		['the card has no 16-bit numbers', () => (withJspi(), withCard())],
		['the browser has no JSPI', () => (vi.stubGlobal('WebAssembly', {}), withCard('shader-f16'))],
		['the browser has no WebGPU', () => (withJspi(), vi.stubGlobal('navigator', {}))],
		[
			'there is no card',
			() => (withJspi(), vi.stubGlobal('navigator', { gpu: { requestAdapter: async () => null } }))
		],
		[
			'asking for the card fails',
			() => (
				withJspi(),
				vi.stubGlobal('navigator', { gpu: { requestAdapter: () => Promise.reject(new Error('blocked')) } })
			)
		]
	])('uses the processor when %s', async (_, prepare) => {
		prepare();
		expect(await chooseBackend()).toBe('wasm');
	});
});

describe('threadCount', () => {
	it.each([
		[true, 16, 4],
		[true, 2, 2],
		[false, 16, 1]
	])('isolated page: %s, %i cores: %i threads', (crossOriginIsolated, hardwareConcurrency, threads) => {
		vi.stubGlobal('crossOriginIsolated', crossOriginIsolated);
		vi.stubGlobal('navigator', { hardwareConcurrency });
		expect(threadCount()).toBe(threads);
	});
});
