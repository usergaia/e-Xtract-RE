const LOCALE = 'en';

/** "26 Dec", and "26 Dec 2025" when it was in another year. */
export function shortDate(time: number, now = Date.now()): string {
	const date = new Date(time);
	const thisYear = date.getFullYear() === new Date(now).getFullYear();
	const parts = new Intl.DateTimeFormat(LOCALE, {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).formatToParts(date);
	const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;
	return [part('day'), part('month'), thisYear ? undefined : part('year')].filter(Boolean).join(' ');
}
