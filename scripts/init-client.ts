#!/usr/bin/env bun
/**
 * Turns a fresh copy of this starter into a named client project.
 *
 *   bun run init:client --name "Acme Dental" --slug acme-dental --url https://www.acmedental.com
 *
 * Flags you leave out are asked for. It rewrites:
 *   - package.json              repo name, which is the client slug
 *   - apps/www/site.config.ts   slug (<client>-www), url, lang
 *   - apps/www/wrangler.jsonc   Worker, D1 database and R2 bucket names
 *   - apps/www/seed/seed.json   site title
 *
 * It only edits files. Cloudflare resources are created on first deploy.
 * For a second site, use `bun run new:site`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
	options: {
		name: { type: "string" },
		slug: { type: "string" },
		url: { type: "string" },
		lang: { type: "string" },
		"dry-run": { type: "boolean", default: false },
	},
});

function ask(question: string, fallback?: string): string {
	const answer = prompt(fallback ? `${question} (${fallback})` : question)?.trim();
	const value = answer || fallback;
	if (!value) {
		console.error(`A value is required: ${question}`);
		process.exit(1);
	}
	return value;
}

const slugify = (value: string) =>
	value
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

const name = values.name ?? ask("Client or site name?");
const slug =
	values.slug ?? ask("Client slug, used to name the repo and Cloudflare resources?", slugify(name));
const url = (values.url ?? ask("Live URL, with https://?", `https://www.${slug}.com`)).replace(
	/\/+$/,
	"",
);
const lang = values.lang ?? "en";

if (!/^[a-z][a-z0-9-]{1,50}$/.test(slug)) {
	console.error(`"${slug}" is not a valid slug. Use lowercase letters, numbers and hyphens.`);
	process.exit(1);
}
try {
	if (new URL(url).protocol !== "https:") throw new Error("not https");
} catch {
	console.error(`"${url}" is not a valid https URL.`);
	process.exit(1);
}

const root = new URL("../", import.meta.url);
const changes: string[] = [];

function rewrite(path: string, edits: Array<[RegExp, string]>) {
	const file = new URL(path, root);
	const before = readFileSync(file, "utf8");
	let after = before;
	for (const [pattern, replacement] of edits) {
		if (!pattern.test(after)) {
			console.error(`Could not find ${pattern} in ${path}. Was this already initialised?`);
			process.exit(1);
		}
		after = after.replace(pattern, replacement);
	}
	if (after !== before) {
		changes.push(path);
		if (!values["dry-run"]) writeFileSync(file, after);
	}
}

// Each site's Cloudflare resources are named <client>-<site>, so a second site never collides.
const siteSlug = `${slug}-www`;

rewrite("apps/www/site.config.ts", [
	[/slug: "[^"]*"/, `slug: ${JSON.stringify(siteSlug)}`],
	[/url: "[^"]*"/, `url: ${JSON.stringify(url)}`],
	[/lang: "[^"]*"/, `lang: ${JSON.stringify(lang)}`],
	// A new client starts with contrast problems failing the build.
	[/contrast: "(?:warn|error)"/, `contrast: "error"`],
]);
rewrite("packages/ui/src/lib/tokens.ts", [
	[
		/contrastPolicy: "error" \| "warn" = "(?:warn|error)"/,
		`contrastPolicy: "error" | "warn" = "error"`,
	],
]);
rewrite("apps/www/wrangler.jsonc", [
	[/"name": "[^"]*"/, `"name": ${JSON.stringify(siteSlug)}`],
	[/"database_name": "[^"]*"/, `"database_name": ${JSON.stringify(siteSlug)}`],
	[/"bucket_name": "[^"]*"/, `"bucket_name": ${JSON.stringify(`${siteSlug}-media`)}`],
]);
rewrite("apps/www/seed/seed.json", [
	[/("settings": \{\s*"title": )"[^"]*"/, `$1${JSON.stringify(name)}`],
]);
rewrite("package.json", [[/"name": "[^"]*"/, `"name": ${JSON.stringify(slug)}`]]);

console.log(
	`${values["dry-run"] ? "Would update" : "Updated"}:\n${changes.map((file) => `  ${file}`).join("\n")}`,
);
console.log(`
Next:
  1. bun run seed      create local data, then bun run dev
  2. Rebrand in packages/ui/src/lib/tokens.ts and src/styles.css, then bun run test
  3. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID as GitHub secrets to deploy
  4. bun run new:site  when the client needs another site
`);
