import { createServer } from 'vite';

export interface DevServer {
	url: string;
	close: () => Promise<void>;
}

/** The development server on a free port, so that tests can load single modules and components. */
export async function startDevServer(): Promise<DevServer> {
	const server = await createServer({
		server: { host: '127.0.0.1', port: 0, fs: { allow: ['.'] } },
		logLevel: 'error'
	});
	await server.listen();
	return { url: server.resolvedUrls?.local[0] ?? '', close: () => server.close() };
}
