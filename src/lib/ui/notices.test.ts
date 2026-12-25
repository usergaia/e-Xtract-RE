import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notices } from './notices.svelte.ts';

const LONG = 'There’s no room left to save this scan. Delete some past scans to make space.';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
	notices.hide();
	vi.useRealTimers();
});

const isGoneAfter = (seconds: number) => {
	vi.advanceTimersByTime(seconds * 1000);
	return notices.message === null;
};

describe('notices', () => {
	it('disappear by themselves', () => {
		notices.show('Image saved');
		expect(isGoneAfter(3)).toBe(false);
		expect(isGoneAfter(1)).toBe(true);
	});

	it('stay longer when there is more to read, or something to undo', () => {
		for (const show of [() => notices.show(LONG), () => notices.show('Fan removed', { undo: () => {} })]) {
			show();
			expect(isGoneAfter(6)).toBe(false);
			expect(isGoneAfter(2)).toBe(true);
			expect(notices.undo).toBeNull();
		}
	});

	it('wait while someone points at them', () => {
		notices.show('Image saved');
		notices.pause();
		expect(isGoneAfter(60)).toBe(false);
		notices.resume();
		expect(isGoneAfter(4)).toBe(true);
	});

	it('give a new message its full time', () => {
		notices.show('Fan added');
		expect(isGoneAfter(3)).toBe(false);
		notices.show('Fan removed');
		expect(isGoneAfter(3)).toBe(false);
		expect(notices.message).toBe('Fan removed');
	});

	it('go away with their screen, or one screen later when asked to stay', () => {
		notices.show('Image saved');
		notices.screenChanged();
		expect(notices.message).toBeNull();
		notices.show('Fan added', { stays: true });
		notices.screenChanged();
		expect(notices.message).toBe('Fan added');
		notices.screenChanged();
		expect(notices.message).toBeNull();
	});
});
