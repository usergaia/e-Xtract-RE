import { createReadStream, readFileSync, statSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defaultClientConditions, type Connect, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Multi-core scanning needs a cross-origin isolated page. The host reads these headers from
 * static/_headers, and so does this file. "credentialless" (instead of "require-corp") keeps
 * iFixit's pictures loading.
 */
const ISOLATION_HEADERS = [
	...readFileSync('static/_headers', 'utf8').matchAll(/^\s+(Cross-Origin-[\w-]+): (\S+)/gm)
];
const addIsolationHeaders: Connect.NextHandleFunction = (_request, response, next) => {
	for (const [, name = '', value = ''] of ISOLATION_HEADERS) response.setHeader(name, value);
	next();
};

/** Serves the local copies in models/. They aren't in static/, because that would put them in the finished site. */
const serveLocalModels: Connect.NextHandleFunction = (request, response, next) => {
	const path = /^\/(models\/[\w-][\w.-]*\.onnx)$/.exec(request.url ?? '')?.[1];
	const file = path && statSync(path, { throwIfNoEntry: false });
	if (!file) return next();
	response.setHeader('Content-Length', file.size);
	createReadStream(path).pipe(response);
};

/** Vite's own `server.headers` doesn't reach the pages SvelteKit answers, so this comes first in line. */
const localServer: Plugin = {
	name: 'local-server',
	configureServer: (server) => void server.middlewares.use(addIsolationHeaders).use(serveLocalModels),
	configurePreviewServer: (server) => void server.middlewares.use(addIsolationHeaders).use(serveLocalModels)
};

export default defineConfig({
	plugins: [
		localServer,
		sveltekit({
			compilerOptions: { runes: true },
			// Hosts show 404.html for addresses that don't exist.
			adapter: adapter({ fallback: '404.html' })
		})
	],
	resolve: {
		// Use the ONNX Runtime build that loads its engine files from URLs we give it (src/lib/ml/engine.ts).
		conditions: ['onnxruntime-web-use-extern-wasm', ...defaultClientConditions]
	},
	optimizeDeps: { exclude: ['onnxruntime-web'] },
	assetsInclude: ['**/*.wasm'],
	worker: { format: 'es' },
	test: { include: ['src/**/*.test.ts'], environment: 'node' }
});
