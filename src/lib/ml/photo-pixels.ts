import type { Size } from '#lib/contracts/part.ts';
import { ScanError } from '#lib/contracts/scanner.ts';
import { BORDER_GREY, INPUT_SIZE, placePhoto, type Placement } from './letterbox.ts';

export interface PhotoPixels {
	/** Red, green, blue, alpha of the square the model looks at. */
	pixels: Uint8ClampedArray;
	place: Placement;
	photoSize: Size;
}

/** Opens the photo upright and draws it into the model's square, on grey. */
export async function readPhotoPixels(photo: Blob): Promise<PhotoPixels> {
	const bitmap = await createImageBitmap(photo).catch((cause: unknown) => {
		throw new ScanError('unreadable-photo', { cause });
	});
	try {
		const photoSize = { width: bitmap.width, height: bitmap.height };
		const place = placePhoto(photoSize);
		const context = new OffscreenCanvas(INPUT_SIZE, INPUT_SIZE).getContext('2d', {
			willReadFrequently: true
		});
		if (!context) throw new ScanError('engine-failed');
		context.fillStyle = `rgb(${BORDER_GREY} ${BORDER_GREY} ${BORDER_GREY})`;
		context.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE);
		context.drawImage(bitmap, place.left, place.top, place.width, place.height);
		return { pixels: context.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE).data, place, photoSize };
	} finally {
		bitmap.close();
	}
}
