/**
 * What `bun run test` runs for this site, and what CI runs:
 *
 *   1. seed a local database (scripts/seed-local.mjs),
 *   2. build for production, with this site's local URL as the canonical origin
 *      so the SEO checks can compare canonicals exactly,
 *   3. run the Playwright accessibility and SEO suites against that build.
 *
 * Extra arguments go to Playwright, for example `bun run test -- tests/seo.spec.ts`.
 */
import { spawnSync } from "node:child_process";

import { site } from "../site.config.ts";

const env = { ...process.env, SITE_URL: `http://localhost:${site.port}` };

function run(command, args) {
	const result = spawnSync(command, args, { stdio: "inherit", env });
	if (result.status !== 0) process.exit(result.status ?? 1);
}

run("node", ["scripts/seed-local.mjs"]);
run("astro", ["build"]);
run("playwright", ["test", "--trace", "off", ...process.argv.slice(2)]);
