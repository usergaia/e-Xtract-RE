import { describe, expect, it, vi } from 'vitest';
import type { Part, Plan } from '#lib/contracts/part.ts';
import type { Detection } from '#lib/contracts/scanner.ts';
import { StorageFullError, type ScanStore } from '#lib/contracts/storage.ts';
import { text } from '#lib/text.ts';
import { choosePlan, confirm } from './part-changes.ts';
import { ScanSession } from './session.svelte.ts';
import { makePart, makePhoto, memoryStore, memoryVisit } from './testing.ts';

const DETECTIONS: Detection[] = [
	{ label: 'fan', score: 0.9, box: [0, 0, 0.5, 0.5] },
	{ label: 'battery', score: 0.5, box: [0.5, 0.5, 1, 1] }
];

async function start(store: ScanStore = memoryStore(), detections = DETECTIONS) {
	const visit = memoryVisit();
	const tell = vi.fn<(message: string) => void>();
	const session = new ScanSession(() => store, visit, tell);
	session.chooseDevice('laptop');
	await session.begin(makePhoto(), detections);
	const reload = async () => {
		const next = new ScanSession(() => store, visit, tell);
		await next.restore();
		return next;
	};
	return { session, store, tell, reload };
}
const idOf = (session: ScanSession, index: number) => session.parts[index]?.id ?? '';

describe('reloading', () => {
	it('brings back the scan with every change', async () => {
		const { session, reload } = await start();
		session.changePart(idOf(session, 1), confirm);
		session.changePart(idOf(session, 0), (part) => choosePlan(part, 'keep'));
		const after = await reload();
		expect(after.parts).toEqual(session.parts);
		expect(after.parts[0]?.plan).toBe('keep');
		expect([after.device, after.toCheck]).toEqual(['laptop', 1]);
	});

	it('brings back the device before there is a photo', async () => {
		const visit = memoryVisit();
		new ScanSession(memoryStore, visit, () => {}).chooseDevice('telecom');
		const after = new ScanSession(memoryStore, visit, () => {});
		await after.restore();
		expect([after.device, after.scan]).toEqual(['telecom', null]);
	});

	it('goes on without a scan when it is gone or the store fails', async () => {
		const { session, store, reload } = await start();
		await store.remove(session.scan?.id ?? '');
		expect((await reload()).scan).toBeNull();
		store.get = () => Promise.reject(new Error('blocked'));
		expect((await reload()).scan).toBeNull();
	});

	it('remembers the model for each device', async () => {
		const { session, reload } = await start();
		session.rememberModel('laptop', 'Acer Aspire 5');
		session.chooseDevice('computer');
		const after = await reload();
		expect([after.modelOf('laptop'), after.modelOf('computer')]).toEqual(['Acer Aspire 5', '']);
	});
});

describe('parts', () => {
	it('puts a removed part back where it was', async () => {
		const { session } = await start();
		const before = session.parts;
		const undo = session.removePart(idOf(session, 0));
		expect(session.parts).toHaveLength(1);
		undo();
		expect(session.parts).toEqual(before);
	});

	it('does not put it into another scan', async () => {
		const { session } = await start();
		const undo = session.removePart(idOf(session, 0));
		await session.begin(makePhoto(), []);
		undo();
		expect(session.parts).toEqual([]);
	});

	it('drops the plan to sell for batteries and unsure parts, and no other plan', async () => {
		const { session } = await start();
		const id = idOf(session, 0);
		const planAfterEditing = (change: Partial<Part>) => {
			session.putPart(makePart({ id, plan: 'sell', ...change }));
			return session.part(id)?.plan;
		};
		expect(planAfterEditing({ label: 'fan' })).toBe('sell');
		expect(planAfterEditing({ label: 'battery' })).toBeNull();
		expect(planAfterEditing({ label: 'cmos' })).toBeNull();
		expect(planAfterEditing({ label: null, status: 'unsure' })).toBeNull();
		expect(planAfterEditing({ label: 'battery', plan: 'recycle' })).toBe('recycle');
	});
});

describe('the same scan in two tabs', () => {
	async function twoTabs(detections = DETECTIONS) {
		const { session: first, store } = await start(memoryStore(), detections);
		const second = new ScanSession(
			() => store,
			memoryVisit(),
			() => {}
		);
		if (first.scan) await second.open(first.scan);
		const plans = async () => (await store.list())[0]?.parts.map(({ plan }) => plan);
		return { first, second, store, plans };
	}
	const plan = (session: ScanSession, index: number, plan: Plan) =>
		session.changePart(idOf(session, index), (part) => choosePlan(part, plan));

	it('keeps what was chosen in the other tab', async () => {
		const { first, second, plans } = await twoTabs();
		plan(second, 1, 'recycle');
		first.mayBeOutdated = true;
		await first.restore();
		expect(first.parts[1]?.plan).toBe('recycle');
		plan(first, 0, 'keep');
		expect(await plans()).toEqual(['keep', 'recycle']);
	});

	it('keeps both when something is chosen before the other tab’s choice has been read', async () => {
		const { first, second, plans } = await twoTabs();
		plan(second, 1, 'recycle');
		first.mayBeOutdated = true;
		plan(first, 0, 'keep');
		expect(first.parts[0]?.plan).toBe('keep');
		await first.restore();
		expect(first.parts.map(({ plan }) => plan)).toEqual(['keep', 'recycle']);
		expect(await plans()).toEqual(['keep', 'recycle']);
	});

	it('leaves a scan deleted that was deleted in the other tab', async () => {
		const { first, second, store } = await twoTabs();
		if (second.scan) await second.forget(second.scan);
		first.mayBeOutdated = true;
		plan(first, 0, 'keep');
		await first.restore();
		expect(first.scan).toBeNull();
		expect(await store.list()).toEqual([]);
	});

	it('saves an open scan without parts again when the other tab tidied it away', async () => {
		const { first, second, store } = await twoTabs([]);
		second.chooseDevice('laptop');
		await second.begin(makePhoto(), DETECTIONS);
		expect(await store.get(first.scan?.id ?? '')).toBeNull();
		first.mayBeOutdated = true;
		await first.restore();
		expect(await store.get(first.scan?.id ?? '')).not.toBeNull();
	});

	it('goes on with its own version when that was never saved, or can’t be read', async () => {
		for (const broken of ['save', 'get'] as const) {
			const store = { ...memoryStore(), [broken]: () => Promise.reject(new Error('blocked')) };
			const { session } = await start(store);
			session.mayBeOutdated = true;
			plan(session, 0, 'keep');
			await session.restore();
			expect(session.parts.map(({ plan }) => plan)).toEqual(['keep', null]);
		}
	});
});

describe('past scans', () => {
	it('lists scans with parts and forgets empty ones when the next scan starts', async () => {
		const { session, store } = await start(memoryStore(), []);
		expect(await session.past()).toEqual([]);
		expect(await store.list()).toHaveLength(1);
		await session.begin(makePhoto(), DETECTIONS);
		expect(await store.list()).toHaveLength(1);
		expect(await session.past()).toHaveLength(1);
	});

	it('deletes empty scans that a closed tab left behind', async () => {
		const { store } = await start(memoryStore(), []);
		const { session } = await start(store);
		expect(await store.list()).toHaveLength(2);
		expect(await session.past()).toHaveLength(1);
		expect(await store.list()).toHaveLength(1);
	});

	it('deletes a scan and brings it back, photo included', async () => {
		const { session } = await start();
		const [scan] = await session.past();
		if (!scan) throw new Error('No scan');
		const undo = await session.forget(scan);
		expect(session.scan).toBeNull();
		expect(await session.past()).toEqual([]);
		await undo();
		const [back] = await session.past();
		expect(back?.id).toBe(scan.id);
		expect(await back?.photo.blob.text()).toBe('photo');
	});

	it('brings back copies of the photos: the browser may drop its own when a scan is deleted', async () => {
		const { session } = await start();
		const closeUp = makePhoto();
		session.putPart(makePart({ closeUp }));
		const [scan] = await session.past();
		if (!scan) throw new Error('No scan');
		const undo = await session.forget(scan);
		for (const { blob } of [scan.photo, closeUp]) {
			vi.spyOn(blob, 'text').mockRejectedValue(new Error('gone'));
			vi.spyOn(blob, 'arrayBuffer').mockRejectedValue(new Error('gone'));
		}
		await undo();
		const [back] = await session.past();
		const photos = [back?.photo.blob, back?.parts.find(({ closeUp }) => closeUp)?.closeUp?.blob];
		expect(await Promise.all(photos.map((blob) => blob?.text()))).toEqual(['photo', 'photo']);
		expect(photos.map((blob) => blob?.type)).toEqual(['image/jpeg', 'image/jpeg']);
	});
});

describe('when saving fails', () => {
	const failing = (error: Error): ScanStore => ({ ...memoryStore(), save: () => Promise.reject(error) });

	it('keeps going and says so once', async () => {
		const { session, tell } = await start(failing(new StorageFullError()));
		session.changePart(idOf(session, 1), confirm);
		await Promise.resolve();
		expect(session.parts).toHaveLength(2);
		expect(tell.mock.calls).toEqual([[text.scans.full]]);
	});

	it('tells full storage from blocked storage', async () => {
		const { tell } = await start(failing(new Error('blocked')));
		expect(tell).toHaveBeenCalledWith(text.scans.unavailable);
	});
});
