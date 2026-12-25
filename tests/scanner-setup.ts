import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import type { DeviceId } from '../src/lib/contracts/part.ts';
import type { Detection } from '../src/lib/contracts/scanner.ts';
import reference from './fixtures/python-reference.json' with { type: 'json' };

const PHOTO_FOLDER = new URL('./photos/', import.meta.url);

export interface ReferencePhoto {
	name: string;
	device: DeviceId;
	width: number;
	height: number;
	detections: Detection[];
}

/** What the original models found in Python, photo by photo. */
export const referencePhotos = Object.values(reference).flatMap(({ device, photos }) =>
	Object.entries(photos).map(([name, photo]) => ({ name, device, ...photo }) as unknown as ReferencePhoto)
);

export const photosMissing = !referencePhotos.every(({ name }) => existsSync(new URL(name, PHOTO_FOLDER)));
export const MISSING_PHOTOS =
	'tests/photos/ is local only: put the 32 reference photos there to run this test';

/**
 * Makes sure that headless Edge uses the graphics card. It may do so without these too, so leaving them out
 * doesn't test the processor. Tests do that with an engine file that is broken on purpose.
 */
export const GRAPHICS_CARD = { args: ['--enable-gpu', '--enable-unsafe-webgpu'] };

/** Makes the photos available to the page as /test-photos/<name>. */
export const servePhotos = (page: Page) =>
	page.route('**/test-photos/*', (route) => {
		const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
		return route.fulfill({ path: fileURLToPath(new URL(name, PHOTO_FOLDER)) });
	});
