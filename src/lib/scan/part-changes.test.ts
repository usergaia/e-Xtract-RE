import { describe, expect, it } from 'vitest';
import type { Detection } from '#lib/contracts/scanner.ts';
import {
	choosePlan,
	confirm,
	forgetName,
	leftToCheck,
	markUnsure,
	nameAs,
	partsFrom,
	plansFor,
	withFittingPlan,
	withoutPart,
	withPart,
	withPartAt
} from './part-changes.ts';
import { makePart } from './testing.ts';

const found = (score: number): Detection => ({ label: 'fan', score, box: [0, 0, 0.5, 0.5] });

describe('parts from a scan', () => {
	it('leaves out weak finds, asks about middling ones and trusts strong ones', () => {
		const parts = partsFrom([found(0.75), found(0.74), found(0.3), found(0.29)]);
		expect(parts.map(({ status }) => status)).toEqual(['confirmed', 'to-check', 'to-check']);
		expect(new Set(parts.map(({ id }) => id)).size).toBe(3);
	});

	it('lists what is left to check', () => {
		const parts = [makePart(), makePart({ id: 'b', status: 'to-check' }), makePart({ status: 'unsure' })];
		expect(leftToCheck(parts).map(({ id }) => id)).toEqual(['b']);
	});
});

describe('answers', () => {
	const asked = makePart({ label: 'ssd-nvme', status: 'to-check' });

	it('confirms, or keeps the name as a guess', () => {
		expect(confirm(asked)).toMatchObject({ status: 'confirmed', label: 'ssd-nvme' });
		expect(markUnsure(asked)).toMatchObject({ status: 'unsure', label: 'ssd-nvme' });
	});

	it('takes another name and drops a typed one', () => {
		const named = nameAs(makePart({ label: null, customName: 'LCD cable' }), 'wifi-card');
		expect(named).toMatchObject({ label: 'wifi-card', customName: null, status: 'confirmed' });
	});

	it('forgets the name for "Something else"', () => {
		expect(forgetName(asked)).toMatchObject({ label: null, customName: null, status: 'unsure' });
	});

	it('changes nothing in place', () => {
		const before = structuredClone(asked);
		nameAs(asked, 'ram');
		markUnsure(asked);
		expect(asked).toEqual(before);
	});
});

describe('plans', () => {
	it('never offers to sell batteries or parts nobody confirmed', () => {
		expect(plansFor(makePart())).toContain('sell');
		expect(plansFor(makePart({ label: null, customName: 'LCD cable' }))).toContain('sell');
		expect(plansFor(makePart({ label: 'battery' }))).not.toContain('sell');
		expect(plansFor(makePart({ label: 'cmos' }))).not.toContain('sell');
		expect(plansFor(makePart({ status: 'unsure' }))).not.toContain('sell');
	});

	it('clears the plan when it is chosen twice', () => {
		const chosen = choosePlan(makePart(), 'keep');
		expect(chosen.plan).toBe('keep');
		expect(choosePlan(chosen, 'sell').plan).toBe('sell');
		expect(choosePlan(chosen, 'keep').plan).toBeNull();
	});

	it('drops "sell" when the part turns out to be a battery or uncertain', () => {
		const forSale = makePart({ plan: 'sell' });
		expect(nameAs(forSale, 'battery').plan).toBeNull();
		expect(markUnsure(forSale).plan).toBeNull();
		expect(withFittingPlan(forSale).plan).toBe('sell');
		expect(markUnsure(makePart({ plan: 'recycle' })).plan).toBe('recycle');
	});
});

describe('the list', () => {
	const [a, b, c] = [makePart({ id: 'a' }), makePart({ id: 'b' }), makePart({ id: 'c' })];

	it('replaces a part in place and adds new ones at the end', () => {
		expect(withPart([a, b], { ...a, label: 'ram' }).map(({ label }) => label)).toEqual(['ram', 'fan']);
		expect(withPart([a, b], c)).toEqual([a, b, c]);
	});

	it('puts a removed part back where it was, once', () => {
		const without = withoutPart([a, b, c], 'b');
		expect(without).toEqual([a, c]);
		expect(withPartAt(without, b, 1)).toEqual([a, b, c]);
		expect(withPartAt([a, b, c], b, 1)).toEqual([a, b, c]);
	});
});
