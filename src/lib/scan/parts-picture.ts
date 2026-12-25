import type { Part } from '#lib/contracts/part.ts';
import type { Scan } from '#lib/contracts/storage.ts';
import { DEVICES } from '#lib/data/devices.ts';
import { text } from '#lib/text.ts';
import { cropArea, photoOf, ratioOf } from './geometry.ts';
import { fullName } from './part-names.ts';
import { arrangeRows, EDGE, PICTURE_WIDTH, type Placed } from './picture-rows.ts';

type Context = OffscreenCanvasRenderingContext2D;

const TITLE_FONT = '600 48px "Schibsted Grotesk Variable", sans-serif';
const NAME_FONT = '600 26px "Schibsted Grotesk Variable", sans-serif';
const TITLE_BASELINE = 108;
const NAME_BASELINE = 38;

const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name);

function drawCrop(context: Context, bitmap: ImageBitmap, part: Part, place: Placed) {
	const { left, top, width, height } = cropArea(part);
	context.save();
	if (part.outline) {
		context.beginPath();
		for (const [x, y] of part.outline) {
			context.lineTo(place.left + x * place.width, place.top + y * place.height);
		}
		context.clip();
	}
	context.drawImage(
		bitmap,
		left * bitmap.width,
		top * bitmap.height,
		width * bitmap.width,
		height * bitmap.height,
		place.left,
		place.top,
		place.width,
		place.height
	);
	context.restore();
}

/** Opens one photo at a time: phones run out of memory with several big ones. */
async function drawCrops(context: Context, scan: Scan, places: Placed[]) {
	const photos = new Set(scan.parts.map((part) => photoOf(part, scan.photo).blob));
	for (const photo of photos) {
		const bitmap = await createImageBitmap(photo);
		try {
			scan.parts.forEach((part, index) => {
				const place = places[index];
				if (place && photoOf(part, scan.photo).blob === photo) drawCrop(context, bitmap, part, place);
			});
		} finally {
			bitmap.close();
		}
	}
}

/** "Save image": all parts laid out with their names. */
export async function drawParts(scan: Scan): Promise<Blob> {
	const { parts, photo, device } = scan;
	const ratios = parts.map((part) => ratioOf(cropArea(part), photoOf(part, photo)));
	const { places, height } = arrangeRows(ratios);
	const canvas = new OffscreenCanvas(PICTURE_WIDTH, height);
	const context = canvas.getContext('2d');
	if (!context) throw new Error('No 2D canvas');
	await document.fonts.load(TITLE_FONT);
	context.fillStyle = colour('--page');
	context.fillRect(0, 0, PICTURE_WIDTH, height);
	context.fillStyle = colour('--ink');
	context.font = TITLE_FONT;
	context.fillText(text.parts.imageTitle(DEVICES[device].name, parts.length), EDGE, TITLE_BASELINE);
	context.font = NAME_FONT;
	places.forEach((place, index) => {
		const part = parts[index];
		if (part) context.fillText(fullName(part), place.left, place.top + place.height + NAME_BASELINE);
	});
	await drawCrops(context, scan, places);
	return canvas.convertToBlob({ type: 'image/png' });
}
