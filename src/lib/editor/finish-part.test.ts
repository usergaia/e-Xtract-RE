import { describe, expect, it } from 'vitest';
import type { Part } from '#lib/contracts/part.ts';
import { finishPart, type EditedPart } from './finish-part.ts';

const found: Part = {
	id: 'found',
	label: 'fan',
	customName: null,
	status: 'to-check',
	score: 0.6,
	box: [0.1, 0.1, 0.2, 0.2],
	outline: null,
	drawnByHand: false,
	closeUp: null,
	plan: 'sell'
};
const finish = (change: Partial<EditedPart>) =>
	finishPart({
		device: 'laptop',
		before: found,
		mark: { box: found.box, outline: null },
		redrawn: false,
		closeUp: null,
		name: 'Fan',
		unsure: false,
		...change
	});

describe('finishPart', () => {
	it('confirms a part and keeps the rest when nothing else changed', () => {
		expect(finish({})).toEqual({ ...found, status: 'confirmed' });
	});

	it('makes a new part that was marked by hand', () => {
		const part = finish({ before: null, redrawn: true, name: ' LCD cable ' });
		expect(part).toMatchObject({ label: null, customName: 'LCD cable', status: 'confirmed', score: null });
		expect(part).toMatchObject({ drawnByHand: true, plan: null });
		expect(part.id).toMatch(/^[\da-f-]{36}$/);
	});

	it('drops the scanner’s score with the scanner’s name', () => {
		expect(finish({ name: 'RAM' })).toMatchObject({ label: 'ram', score: null, plan: 'sell' });
	});

	it('keeps an unsure part without a name', () => {
		const part = finish({ name: '', unsure: true });
		expect(part).toMatchObject({ label: null, customName: null, status: 'unsure', score: null });
	});

	it('drops the plan to sell for unsure parts and batteries, and no other plan', () => {
		expect(finish({ unsure: true, name: '' }).plan).toBeNull();
		expect(finish({ name: 'Battery' }).plan).toBeNull();
		expect(finish({ device: 'computer', name: 'CMOS battery' }).plan).toBeNull();
		expect(finish({ name: 'Battery', before: { ...found, plan: 'recycle' } }).plan).toBe('recycle');
	});

	it('remembers that the place was drawn by hand', () => {
		expect(finish({ redrawn: true }).drawnByHand).toBe(true);
		expect(finish({ before: { ...found, drawnByHand: true } }).drawnByHand).toBe(true);
	});
});
