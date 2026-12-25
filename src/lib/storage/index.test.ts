import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Part } from '#lib/contracts/part.ts';
import { StorageFullError, type Scan } from '#lib/contracts/storage.ts';
import { createScanStore } from './index.ts';

const photo = (content: string) => ({
	blob: new Blob([content], { type: 'image/jpeg' }),
	width: 4,
	height: 3
});
const part: Part = {
	id: 'part-1',
	label: 'battery',
	customName: null,
	status: 'confirmed',
	score: 0.9,
	box: [0.1, 0.2, 0.3, 0.4],
	outline: [
		[0, 0],
		[1, 0.5],
		[0.5, 1]
	],
	drawnByHand: true,
	closeUp: photo('close-up'),
	plan: 'recycle'
};
const scan = (id: string, createdAt: number): Scan => ({
	id,
	createdAt,
	device: 'laptop',
	photo: photo(`photo of ${id}`),
	parts: [part]
});

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('scan store', () => {
	it('gives back a scan with its photos, also after a reload', async () => {
		await createScanStore().save(scan('a', 1));
		const loaded = await createScanStore().get('a');
		expect(loaded).toEqual(scan('a', 1));
		expect(await loaded?.photo.blob.text()).toBe('photo of a');
		expect(await loaded?.parts[0]?.closeUp?.blob.text()).toBe('close-up');
	});

	it('lists the newest first', async () => {
		const store = createScanStore();
		for (const [id, createdAt] of [
			['old', 1],
			['new', 3],
			['middle', 2]
		] as const)
			await store.save(scan(id, createdAt));
		expect((await store.list()).map(({ id }) => id)).toEqual(['new', 'middle', 'old']);
	});

	it('replaces a scan with the same id and removes one', async () => {
		const store = createScanStore();
		await store.save(scan('a', 1));
		await store.save({ ...scan('a', 1), parts: [] });
		expect((await store.list()).map(({ parts }) => parts)).toEqual([[]]);
		await store.remove('a');
		await store.remove('never there');
		expect(await store.get('a')).toBeNull();
		expect(await store.list()).toEqual([]);
	});

	it('stores reactive objects, which can’t be copied by the browser itself', async () => {
		const reactive = new Proxy(scan('a', 1), {});
		expect(() => structuredClone(reactive)).toThrow();
		await createScanStore().save(reactive);
		expect(await createScanStore().get('a')).toEqual(scan('a', 1));
	});

	it('tells when there is no room left, and still works', async () => {
		const store = createScanStore();
		await store.save(scan('a', 1));
		vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(() => {
			throw new DOMException('Full', 'QuotaExceededError');
		});
		await expect(store.save(scan('b', 2))).rejects.toBeInstanceOf(StorageFullError);
		expect(await store.list()).toHaveLength(1);
	});

	it('passes on other errors as they are', async () => {
		const broken = { ...scan('a', 1), id: undefined as unknown as string };
		const error = await createScanStore()
			.save(broken)
			.catch((error: unknown) => error);
		expect(error).not.toBeInstanceOf(StorageFullError);
		expect(error).toMatchObject({ name: 'DataError' });
	});

	it.each([
		['is missing', undefined],
		[
			'is blocked',
			{
				open: () => {
					throw new DOMException('Denied', 'SecurityError');
				}
			}
		]
	])('rejects clearly when storage %s, and tries again next time', async (_, indexedDB) => {
		vi.stubGlobal('indexedDB', indexedDB);
		const store = createScanStore();
		await expect(store.save(scan('a', 1))).rejects.toThrow('doesn’t allow storage');
		await expect(store.list()).rejects.toThrow('doesn’t allow storage');
		vi.stubGlobal('indexedDB', new IDBFactory());
		expect(await store.list()).toEqual([]);
	});

	it('lets a newer version of the app in another tab upgrade', async () => {
		const store = createScanStore();
		await store.save(scan('a', 1));
		const upgraded = await new Promise<boolean>((resolve) => {
			const request = indexedDB.open('e-xtract', 2);
			request.onsuccess = () => (request.result.close(), resolve(true));
			request.onblocked = () => resolve(false);
		});
		expect(upgraded).toBe(true);
	});
});
