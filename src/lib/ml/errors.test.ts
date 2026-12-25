import { expect, it } from 'vitest';
import { ScanError } from '#lib/contracts/scanner.ts';
import { toScanError } from './errors.ts';

it.each([
	[new RangeError('WebAssembly.Memory(): could not allocate memory'), 'out-of-memory'],
	[new RangeError('Array buffer allocation failed'), 'out-of-memory'],
	[new Error('failed to call OrtRun(). std::bad_alloc'), 'out-of-memory'],
	[new Error('no available backend found. ERR: [webgpu] TypeError: Failed to fetch'), 'download-failed'],
	[new TypeError('Importing a module script failed.'), 'download-failed'],
	[new Error('The device was lost'), 'engine-failed'],
	[12345, 'engine-failed']
])('%s is %s', (error, code) => {
	expect(toScanError(error)).toMatchObject({ code, cause: error });
});

it('leaves errors that already have a code alone', () => {
	const error = new ScanError('unreadable-photo');
	expect(toScanError(error)).toBe(error);
});
