import type { Photo } from '#lib/contracts/part.ts';

/** Long side of the photos the app keeps. The scanner itself looks at 1280 pixels. */
export const MAX_PHOTO_EDGE = 2048;
const JPEG_QUALITY = 0.9;

/**
 * Turns a picked file into the one photo the app works with: upright, not larger than needed,
 * and without the location and other details cameras add. Rejects when the file isn't a photo.
 */
export async function loadPhoto(file: Blob): Promise<Photo> {
	const bitmap = await createImageBitmap(file);
	try {
		const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
		const width = Math.max(1, Math.round(bitmap.width * scale));
		const height = Math.max(1, Math.round(bitmap.height * scale));
		const canvas = new OffscreenCanvas(width, height);
		const context = canvas.getContext('2d');
		if (!context) throw new Error('No 2D canvas');
		context.drawImage(bitmap, 0, 0, width, height);
		return { blob: await canvas.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY }), width, height };
	} finally {
		bitmap.close();
	}
}
