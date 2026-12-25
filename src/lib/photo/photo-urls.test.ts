import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { holdPhotoUrl, showPhoto } from './photo-urls.ts';

/** Addresses in use. The browser keeps a photo in memory for as long as it has one. */
const inUse = new Set<string>();

beforeEach(() => {
	inUse.clear();
	const create = URL.createObjectURL.bind(URL);
	vi.spyOn(URL, 'createObjectURL').mockImplementation((photo) => {
		const url = create(photo);
		inUse.add(url);
		return url;
	});
	vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url) => void inUse.delete(url));
});
afterEach(() => vi.restoreAllMocks());

it('shares one address per photo and frees it with the last user', () => {
	const photo = new Blob(['photo']);
	const first = holdPhotoUrl(photo);
	const second = holdPhotoUrl(photo);
	expect(second.url).toBe(first.url);
	expect([...inUse]).toEqual([first.url]);
	first.release();
	expect(inUse.size).toBe(1);
	second.release();
	expect(inUse.size).toBe(0);
});

it('makes a new address when a photo is shown again later', () => {
	const photo = new Blob(['photo']);
	holdPhotoUrl(photo).release();
	const again = holdPhotoUrl(photo);
	expect([...inUse]).toEqual([again.url]);
	again.release();
});

it('gives an image its photo, and frees it when the image goes away', () => {
	const image = { src: '' } as HTMLImageElement;
	const release = showPhoto(new Blob(['photo']))(image);
	expect([...inUse]).toEqual([image.src]);
	release?.();
	expect(inUse.size).toBe(0);
});
