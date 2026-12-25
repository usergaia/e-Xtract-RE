import { redirect } from '@sveltejs/kit';
import { text } from '#lib/text.ts';
import { notices } from '#lib/ui/notices.svelte.ts';
import { leftToCheck } from './part-changes.ts';
import { session } from './session.svelte.ts';

/**
 * `load` functions of the scan screens. They bring the scan back after a reload, and send people who
 * open an address too early, or whose scan was deleted in another tab, to the screen that comes before it.
 */
const SEE_OTHER = 303;

export async function needDevice() {
	await session.restore();
	return { device: session.device ?? redirect(SEE_OTHER, '/scan') };
}

export async function needScan() {
	const hadScan = session.scan !== null;
	await session.restore();
	if (hadScan && !session.scan) notices.show(text.scans.removed, { stays: true });
	return { scan: session.scan ?? redirect(SEE_OTHER, '/scan') };
}

export async function needPart({ url }: { url: URL }) {
	const { scan } = await needScan();
	const part = session.part(url.searchParams.get('id'));
	return { scan, part: part ?? redirect(SEE_OTHER, '/scan/parts') };
}

/** With an id: that part again, from "Compare photos". Without: the next one nobody has checked. */
export async function needPartToCheck({ url }: { url: URL }) {
	if (url.searchParams.has('id')) return { ...(await needPart({ url })), again: true };
	const { scan } = await needScan();
	const [part] = leftToCheck(scan.parts);
	return { scan, part: part ?? redirect(SEE_OTHER, '/scan/parts'), again: false };
}

/** With an id: change that part. Without: add a new one. */
export async function needEditable({ url }: { url: URL }) {
	if (url.searchParams.has('id')) return needPart({ url });
	return { ...(await needScan()), part: null };
}
