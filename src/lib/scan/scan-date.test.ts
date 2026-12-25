import { expect, it } from 'vitest';
import { shortDate } from './scan-date.ts';

const at = (year: number, month: number, day: number) => new Date(year, month - 1, day, 12).getTime();

it('names the year only when it is another one', () => {
	expect(shortDate(at(2026, 12, 26), at(2026, 12, 31))).toBe('26 Dec');
	expect(shortDate(at(2026, 12, 26), at(2027, 1, 2))).toBe('26 Dec 2026');
});
