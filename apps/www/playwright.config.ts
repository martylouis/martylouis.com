import { defineConfig, devices } from "@playwright/test";

import { site } from "./site.config.ts";

/**
 * Accessibility and SEO checks that run against the production build.
 *
 *   bun run test        seed local data, build, then run everything (what CI runs)
 *   bun run test:only   rerun the checks against the build you already have
 *
 * To check a deployed site instead, set BASE_URL (and SITE_URL if its
 * canonical origin differs). No local server is started in that case.
 */
const localUrl = `http://localhost:${site.port}`;
const baseURL = process.env.BASE_URL ?? localUrl;

export default defineConfig({
	testDir: "./tests",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
	use: {
		baseURL,
		trace: "off",
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /a11y\.spec\.ts/ },
	],
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: "node scripts/preview-server.mjs",
				url: `${localUrl}/robots.txt`,
				reuseExistingServer: !process.env.CI,
				timeout: 120_000,
				// Give the wrapper time to stop the preview server and its workerd process.
				gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
			},
});
