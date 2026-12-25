import type { Attachment } from 'svelte/attachments';

/** Shows a photo in an <img>, and frees its address when the photo changes or the image goes away. */
export const showPhoto =
	(photo: Blob): Attachment<HTMLImageElement> =>
	(image) => {
		const url = URL.createObjectURL(photo);
		image.src = url;
		return () => URL.revokeObjectURL(url);
	};
