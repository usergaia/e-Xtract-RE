import type { Box } from '#lib/contracts/part.ts';
import type { Detection, ModelSpec } from '#lib/contracts/scanner.ts';
import type { Placement } from './letterbox.ts';

/** Finds below this are noise. The models themselves already stop here. */
export const MIN_SCORE = 0.25;

/** Each find is one row: left, top, right, bottom (input pixels), score, class number. */
const ROW_LENGTH = 6;

const toFraction = (value: number, start: number, length: number) =>
	Math.min(1, Math.max(0, (value - start) / length));

function decodeRow(row: Float32Array, photo: Placement, labels: ModelSpec['labels']): Detection | null {
	const [left = 0, top = 0, right = 0, bottom = 0, score = 0, classNumber = -1] = row;
	const label = labels[classNumber];
	// Rows after the last find are filled with zeros.
	if (!label || !(score >= MIN_SCORE)) return null;
	const box: Box = [
		toFraction(left, photo.left, photo.width),
		toFraction(top, photo.top, photo.height),
		toFraction(right, photo.left, photo.width),
		toFraction(bottom, photo.top, photo.height)
	];
	// A box in the grey border has no size left once it is clamped to the photo.
	return box[2] > box[0] && box[3] > box[1] ? { label, score, box } : null;
}

/** Turns the model's output into named parts, with boxes as fractions of the photo. Best score first. */
export function decodeOutput(
	output: Float32Array,
	photo: Placement,
	labels: ModelSpec['labels']
): Detection[] {
	const detections: Detection[] = [];
	for (let start = 0; start + ROW_LENGTH <= output.length; start += ROW_LENGTH) {
		const detection = decodeRow(output.subarray(start, start + ROW_LENGTH), photo, labels);
		if (detection) detections.push(detection);
	}
	return detections.sort((a, b) => b.score - a.score);
}
