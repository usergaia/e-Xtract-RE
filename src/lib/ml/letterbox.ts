import type { Size } from '#lib/contracts/part.ts';

/** The models look at a square of this many pixels. */
export const INPUT_SIZE = 1280;
/** Grey (0 to 255) of the borders around the photo, the same as in training. */
export const BORDER_GREY = 114;
/** Red, green and blue. */
export const INPUT_CHANNELS = 3;

const RGBA_CHANNELS = 4;
const MAX_CHANNEL_VALUE = 255;

/** Where the photo lies inside the square, in input pixels. */
export interface Placement extends Size {
	left: number;
	top: number;
}

/** Fits the photo into the square, centred, without changing its shape. */
export function placePhoto(photo: Size): Placement {
	const scale = INPUT_SIZE / Math.max(photo.width, photo.height);
	const width = Math.max(1, Math.round(photo.width * scale));
	const height = Math.max(1, Math.round(photo.height * scale));
	return {
		width,
		height,
		left: Math.floor((INPUT_SIZE - width) / 2),
		top: Math.floor((INPUT_SIZE - height) / 2)
	};
}

/** Canvas pixels (red, green, blue, alpha, 0 to 255) to model input: all red, all green, all blue, 0 to 1. */
export function toModelInput(pixels: Uint8ClampedArray): Float32Array {
	const count = pixels.length / RGBA_CHANNELS;
	const input = new Float32Array(count * INPUT_CHANNELS);
	for (let channel = 0; channel < INPUT_CHANNELS; channel++) {
		const start = channel * count;
		for (let index = 0; index < count; index++)
			input[start + index] = (pixels[index * RGBA_CHANNELS + channel] ?? 0) / MAX_CHANNEL_VALUE;
	}
	return input;
}
