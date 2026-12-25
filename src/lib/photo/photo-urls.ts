import type { Attachment } from 'svelte/attachments';

/**
 * One address per photo, shared by everything that shows it, so the browser decodes a photo once
 * however many parts are cut out of it. The address is freed when nothing shows the photo any more.
 */
const urls = new Map<Blob, { url: string; users: number }>();

/** Returns the photo's address and a function that gives it back. */
export function holdPhotoUrl(photo: Blob) {
	const entry = urls.get(photo) ?? { url: URL.createObjectURL(photo), users: 0 };
	entry.users++;
	urls.set(photo, entry);
	const release = () => {
		entry.users--;
		if (entry.users > 0) return;
		URL.revokeObjectURL(entry.url);
		urls.delete(photo);
	};
	return { url: entry.url, release };
}

/** Use on an image: `<img {@attach showPhoto(blob)} alt="" />` */
export const showPhoto =
	(photo: Blob): Attachment<HTMLImageElement> =>
	(image) => {
		const { url, release } = holdPhotoUrl(photo);
		image.src = url;
		return release;
	};
