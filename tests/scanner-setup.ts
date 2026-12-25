import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { createServer, type ViteDevServer } from 'vite';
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

/** Headless Edge only uses the graphics card when told to. */
export const GRAPHICS_CARD = { args: ['--enable-gpu', '--enable-unsafe-webgpu'] };

/** The development server, so that tests can import single modules of the scanner. */
export async function startDevServer(): Promise<{ server: ViteDevServer; url: string }> {
	const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
	await server.listen();
	return { server, url: server.resolvedUrls?.local[0] ?? '' };
}

/** Makes the photos available to the page as /test-photos/<name>. */
export const servePhotos = (page: Page) =>
	page.route('**/test-photos/*', (route) => {
		const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
		return route.fulfill({ path: fileURLToPath(new URL(name, PHOTO_FOLDER)) });
	});
