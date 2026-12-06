#!/usr/bin/env bun
/**
 * Adds another site for the same client by copying apps/www.
 *
 *   bun run new:site --name docs --title "Acme Docs" --url https://docs.acmedental.com
 *
 * The new site lives in apps/<name> and is fully separate from the others:
 * its own Worker, D1 database, R2 bucket, CMS admin, seed and tests. What it
 * shares is the design system in packages/ui and the tooling in packages/config.
 *
 * It gets the next free local port, so every site can run at the same time.
 * The copy starts with the same pages and blocks as www. Trim its seed and
 * routes to what the new site needs.
 */
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({
	options: {
		name: { type: "string" },
		title: { type: "string" },
		url: { type: "string" },
		from: { type: "string", default: "www" },
	},
});

function ask(question: string, fallback?: string): string {
	const answer = prompt(fallback ? `${question} (${fallback})` : question)?.trim();
	const value = answer || fallback;
	if (!value) fail(`A value is required: ${question}`);
	return value as string;
}

function fail(message: string): never {
	console.error(message);
	process.exit(1);
}

const root = fileURLToPath(new URL("../", import.meta.url));
const client = JSON.parse(readFileSync(`${root}package.json`, "utf8")).name as string;

const name = values.name ?? ask("Folder name for the new site, for example docs or blog?");
if (!/^[a-z][a-z0-9-]{0,30}$/.test(name)) {
	fail(`"${name}" is not a valid name. Use lowercase letters, numbers and hyphens.`);
}
const source = `${root}apps/${values.from}`;
const target = `${root}apps/${name}`;
if (!existsSync(`${source}/site.config.ts`))
	fail(`apps/${values.from} is not a site to copy from.`);
if (existsSync(target)) fail(`apps/${name} already exists.`);

const title = values.title ?? ask("Site title?", name);
const url = (values.url ?? ask("Live URL, with https://?")).replace(/\/+$/, "");
try {
	if (new URL(url).protocol !== "https:") throw new Error("not https");
} catch {
	fail(`"${url}" is not a valid https URL.`);
}

// Next free port: one above the highest any existing site uses.
const ports = readdirSync(`${root}apps`).flatMap((app) => {
	const config = `${root}apps/${app}/site.config.ts`;
	const match = existsSync(config) ? readFileSync(config, "utf8").match(/port: (\d+)/) : null;
	return match ? [Number(match[1])] : [];
});
const port = Math.max(4320, ...ports) + 1;
const slug = `${client}-${name}`;

const SKIP = new Set([
	"node_modules",
	"dist",
	".astro",
	".wrangler",
	".emdash",
	"test-results",
	"playwright-report",
	".turbo",
	"worker-configuration.d.ts",
]);
cpSync(source, target, { recursive: true, filter: (path) => !SKIP.has(basename(path)) });

function rewrite(path: string, edits: Array<[RegExp, string]>) {
	const file = `${target}/${path}`;
	let text = readFileSync(file, "utf8");
	for (const [pattern, replacement] of edits) {
		if (!pattern.test(text)) fail(`Could not find ${pattern} in apps/${name}/${path}.`);
		text = text.replace(pattern, replacement);
	}
	writeFileSync(file, text);
}

rewrite("package.json", [[/"name": "[^"]*"/, `"name": ${JSON.stringify(`@repo/${name}`)}`]]);
rewrite("site.config.ts", [
	[/slug: "[^"]*"/, `slug: ${JSON.stringify(slug)}`],
	[/url: "[^"]*"/, `url: ${JSON.stringify(url)}`],
	[/port: \d+/, `port: ${port}`],
	// A new site starts with contrast problems failing its axe checks.
	[/contrast: "(?:warn|error)"/, `contrast: "error"`],
]);
rewrite("wrangler.jsonc", [
	[/"name": "[^"]*"/, `"name": ${JSON.stringify(slug)}`],
	[/"database_name": "[^"]*"/, `"database_name": ${JSON.stringify(slug)}`],
	[/"bucket_name": "[^"]*"/, `"bucket_name": ${JSON.stringify(`${slug}-media`)}`],
]);
rewrite("seed/seed.json", [[/("settings": \{\s*"title": )"[^"]*"/, `$1${JSON.stringify(title)}`]]);

console.log(`Created apps/${name}
  Worker, database and bucket: ${slug}
  Local URL: http://localhost:${port}

Next:
  1. bun install
  2. bun run seed --filter=@repo/${name}
  3. bun run dev --filter=@repo/${name}
  4. Edit apps/${name}/seed/seed.json and src/pages to fit this site, and
     keep apps/${name}/tests/routes.ts in step with its pages.
`);
