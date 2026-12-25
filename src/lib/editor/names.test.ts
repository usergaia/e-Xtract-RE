import { expect, it } from 'vitest';
import { DEVICES } from '#lib/data/devices.ts';
import { findLabel, suggestNames } from './names.ts';

it('finds a known part whatever the capitals and spaces, for this device only', () => {
	expect(findLabel('laptop', ' nvme ssd ')).toBe('ssd-nvme');
	expect(findLabel('smartphone', 'NVMe SSD')).toBeNull();
	expect(findLabel('laptop', 'LCD cable')).toBeNull();
	expect(findLabel('laptop', '')).toBeNull();
});

it('suggests all parts at first, those with photos apart from the others', () => {
	const { pictured, plain } = suggestNames('laptop', '');
	expect(pictured).toEqual(['battery', 'fan', 'ram', 'ssd-nvme', 'ssd-sata', 'wifi-card']);
	expect([...pictured, ...plain].sort()).toEqual([...DEVICES.laptop.parts].sort());
});

it('narrows the list while typing', () => {
	expect(suggestNames('laptop', 'ssd')).toEqual({
		pictured: ['ssd-nvme', 'ssd-sata'],
		plain: ['ssd-covered']
	});
});

it('shows all again for an own name and after a choice, so that it can be changed', () => {
	expect(suggestNames('laptop', 'LCD cable')).toEqual(suggestNames('laptop', ''));
	expect(suggestNames('laptop', 'Fan')).toEqual(suggestNames('laptop', ''));
});
