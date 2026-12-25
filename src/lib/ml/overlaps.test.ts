import { describe, expect, it } from 'vitest';
import type { Box, PartLabel } from '#lib/contracts/part.ts';
import type { Detection } from '#lib/contracts/scanner.ts';
import reference from '../../../tests/fixtures/python-reference.json' with { type: 'json' };
import { overlap, removeDuplicates } from './overlaps.ts';

const find = (label: PartLabel, score: number, box: Box): Detection => ({ label, score, box });
const labels = (detections: Detection[]) => detections.map(({ label }) => label);

describe('overlap', () => {
	it('is 1 for the same box, 0 for boxes that only touch, and counts shared area once', () => {
		expect(overlap([0, 0, 0.5, 0.5], [0, 0, 0.5, 0.5])).toBe(1);
		expect(overlap([0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5])).toBe(0);
		expect(overlap([0, 0, 0.5, 1], [0.25, 0, 0.75, 1])).toBeCloseTo(1 / 3);
	});
});

describe('removeDuplicates', () => {
	it('keeps the best score when one object got two names', () => {
		const twice = [find('SSD', 0.4, [0.1, 0.1, 0.3, 0.3]), find('SSD-sata', 0.6, [0.1, 0.1, 0.31, 0.3])];
		expect(labels(removeDuplicates(twice))).toEqual(['SSD-sata']);
	});

	it('keeps parts that lie inside others', () => {
		const nested = [
			find('case', 0.9, [0, 0, 1, 1]),
			find('mboard', 0.8, [0.1, 0.1, 0.75, 0.8]),
			find('cooler', 0.7, [0.3, 0.3, 0.5, 0.5]),
			find('cpu', 0.6, [0.36, 0.36, 0.44, 0.44])
		];
		expect(removeDuplicates(nested)).toEqual(nested);
	});

	it('keeps equal parts next to each other', () => {
		const sticks = [find('ram', 0.9, [0.5, 0.2, 0.53, 0.7]), find('ram', 0.8, [0.53, 0.2, 0.56, 0.7])];
		expect(removeDuplicates(sticks)).toHaveLength(2);
	});

	it('removes exactly the known duplicates from the reference photos', () => {
		const removed = Object.values(reference).flatMap(({ photos }) =>
			Object.entries(photos).flatMap(([photo, { detections }]) => {
				const all = detections as unknown as Detection[];
				const kept = removeDuplicates(all);
				return all.filter((item) => !kept.includes(item)).map(({ label }) => `${photo} ${label}`);
			})
		);
		expect(removed.sort()).toEqual([
			'laptop_3.jpg battery',
			'router_1.jpg phone-board',
			'router_1.jpg router-board',
			'router_3.jpg router-board',
			'router_5.jpg router-board',
			'router_7.jpg antenna'
		]);
	});
});
