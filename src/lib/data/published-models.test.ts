import { describe, expect, it } from 'vitest';
import { MODELS } from './models.ts';

/** Asks Hugging Face, so it only runs with `pnpm test:models`. Nothing is downloaded. */
describe.runIf(import.meta.env.MODE === 'production')('the published models', () => {
	it.each(Object.values(MODELS))(
		'$id is online and is the file we expect',
		async ({ url, bytes, sha256 }) => {
			const { headers } = await fetch(url, { method: 'HEAD', redirect: 'manual' });
			expect(headers.get('x-linked-size')).toBe(String(bytes));
			expect(headers.get('x-linked-etag')).toBe(`"${sha256}"`);
		}
	);
});
