import { expect, it } from 'vitest';
import { decodeOutput } from './decode.ts';
import { placePhoto } from './letterbox.ts';

const labels = ['battery', 'fan'] as const;
const wide = placePhoto({ width: 1600, height: 1200 }); // 160 px of border above and below
const tall = placePhoto({ width: 1200, height: 1600 }); // 160 px of border left and right
const EMPTY_ROW = [0, 0, 0, 0, 0, 0];
const decode = (rows: number[][], place = wide) => decodeOutput(new Float32Array(rows.flat()), place, labels);

it('turns input pixels into fractions of a wide photo', () => {
	expect(decode([[128, 256, 640, 640, 0.5, 1], EMPTY_ROW])).toEqual([
		{ label: 'fan', score: 0.5, box: [0.1, 0.1, 0.5, 0.5] }
	]);
});

it('turns input pixels into fractions of a tall photo', () => {
	expect(decode([[256, 128, 640, 640, 0.5, 0]], tall)[0]?.box).toEqual([0.1, 0.1, 0.5, 0.5]);
});

it('clamps boxes to the photo and drops those that lie outside it', () => {
	const inBorder = [100, 10, 200, 150, 0.9, 0];
	expect(decode([[-4, 100, 1290, 1200, 0.5, 0], inBorder]).map(({ box }) => box)).toEqual([[0, 0, 1, 1]]);
});

it('keeps scores from 0.25 up, best first', () => {
	const scores = [0.25, 0.2499, 0.75, Number.NaN].map((score) => [0, 200, 100, 300, score, 0]);
	expect(decode(scores).map(({ score }) => score)).toEqual([0.75, 0.25]);
});

it('ignores class numbers the model has no name for', () => {
	expect(decode([[0, 200, 100, 300, 0.9, 7]])).toEqual([]);
});
