import { defineConfig, devices } from '@playwright/test';

/** Set `PORT` to test while another copy of the app runs on this one. */
const port = Number(process.env.PORT ?? 4300);

export default defineConfig({
	testDir: 'tests',
	outputDir: 'test-results',
	fullyParallel: false,
	workers: 1, // one browser at a time: the models use a lot of memory
	timeout: 45_000,
	reporter: 'list',
	use: { baseURL: `http://127.0.0.1:${port}`, channel: 'msedge', trace: 'retain-on-failure' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
		// The scanner has no screen, so its tests run once.
		{ name: 'phone', testIgnore: '**/scanner*.spec.ts', use: { ...devices['Pixel 7'], channel: 'msedge' } }
	],
	webServer: {
		command: `pnpm build --mode test && pnpm preview --host 127.0.0.1 --port ${port} --strictPort`,
		url: `http://127.0.0.1:${port}`,
		reuseExistingServer: true,
		timeout: 90_000
	}
});
