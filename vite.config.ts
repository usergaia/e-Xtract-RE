import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defaultClientConditions, type Connect, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Multi-core scanning needs a cross-origin isolated page. "credentialless" (instead of
 * "require-corp") keeps iFixit's pictures loading. static/_headers repeats this for the host.
 */
const addIsolationHeaders: Connect.NextHandleFunction = (_request, response, next) => {
	response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
	response.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
	next();
};

/** Vite's own `server.headers` doesn't reach the pages SvelteKit answers, so this comes first in line. */
const isolation: Plugin = {
	name: 'isolation-headers',
	configureServer: (server) => void server.middlewares.use(addIsolationHeaders),
	configurePreviewServer: (server) => void server.middlewares.use(addIsolationHeaders)
};

export default defineConfig({
	plugins: [
		isolation,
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
	assetsInclude: ['**/*.wasm', '**/*.onnx'],
	worker: { format: 'es' },
	test: { include: ['src/**/*.test.ts'], environment: 'node' }
});
