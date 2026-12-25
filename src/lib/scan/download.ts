const FILE_NAME = 'e-xtract-parts.png';
/** Browsers read the file shortly after the click; only then can its address go. */
const RELEASE_AFTER_MS = 10_000;

export function downloadPicture(picture: Blob) {
	const link = document.createElement('a');
	link.download = FILE_NAME;
	link.href = URL.createObjectURL(picture);
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), RELEASE_AFTER_MS);
}
