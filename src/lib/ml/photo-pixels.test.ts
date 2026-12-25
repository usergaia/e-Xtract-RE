import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readPhotoPixels } from './photo-pixels.ts';

const bitmap = { width: 1600, height: 1200, close: vi.fn() };
const pixels = new Uint8ClampedArray(4);
const context = { fillRect: vi.fn(), drawImage: vi.fn(), getImageData: () => ({ data: pixels }) };
const useCanvas = (getContext: () => typeof context | null) =>
	vi.stubGlobal(
		'OffscreenCanvas',
		class {
			getContext = getContext;
		}
	);

beforeEach(() => {
	vi.clearAllMocks();
	vi.stubGlobal('createImageBitmap', async () => bitmap);
	useCanvas(() => context);
});
afterEach(() => vi.unstubAllGlobals());

it('draws the photo between the borders and closes it', async () => {
	const result = await readPhotoPixels(new Blob());
	expect(result).toMatchObject({ pixels, photoSize: { width: 1600, height: 1200 } });
	expect(context.drawImage).toHaveBeenCalledWith(bitmap, 0, 160, 1280, 960);
	expect(bitmap.close).toHaveBeenCalledOnce();
});

it('closes the photo when drawing it fails', async () => {
	useCanvas(() => null);
	await expect(readPhotoPixels(new Blob())).rejects.toMatchObject({ code: 'engine-failed' });
	expect(bitmap.close).toHaveBeenCalledOnce();
});

it('tells when the file is not a photo', async () => {
	vi.stubGlobal('createImageBitmap', () => Promise.reject(new DOMException('', 'InvalidStateError')));
	await expect(readPhotoPixels(new Blob())).rejects.toMatchObject({ code: 'unreadable-photo' });
});
