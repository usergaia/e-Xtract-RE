import { expect, it } from 'vitest';
import { fullName, labelOnPhoto, plainName, searchName } from './part-names.ts';
import { makePart } from './testing.ts';

it('names confirmed parts plainly', () => {
	const part = makePart({ label: 'wifi-card' });
	expect([fullName(part), labelOnPhoto(part), searchName(part)]).toEqual([
		'Wi-Fi card',
		'Wi-Fi card',
		'wireless card'
	]);
});

it('says so when a name is only a guess', () => {
	const part = makePart({ label: 'ssd-nvme', status: 'unsure' });
	expect(fullName(part)).toBe('Possibly an NVMe SSD');
	expect(labelOnPhoto(part)).toBe('NVMe SSD?');
	expect(fullName(makePart({ label: 'ram', status: 'to-check' }))).toBe('Possibly RAM');
});

it('keeps typed names and admits unknown parts', () => {
	expect(fullName(makePart({ label: null, customName: 'LCD cable' }))).toBe('LCD cable');
	const unknown = makePart({ label: null, status: 'unsure' });
	expect(fullName(unknown)).toBe('Unknown part');
	expect(labelOnPhoto(unknown)).toBe('Unknown part');
	expect(plainName(unknown)).toBeNull();
	expect(searchName(unknown)).toBe('');
});
