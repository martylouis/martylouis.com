import { lookup } from "node:dns/promises";

import { expect, test } from "@playwright/test";

import { routes, siteOrigin } from "./routes.ts";

/**
 * SEO smoke test. These are the things that quietly break on a client build
 * and nobody notices until rankings drop: a missing canonical, a duplicated
 * title, a preview that got indexed, a redirect that stopped redirecting.
 */
const seenTitles = new Map<string, string>();
const seenDescriptions = new Map<string, string>();

// One test walks every template so titles and descriptions can be compared
// across pages. Soft assertions mean one bad page doesn't hide the others.
test("head tags on every template", async ({ page }) => {
	for (const route of routes) {
		await test.step(`${route.name} (${route.path})`, async () => {
			const response = await page.goto(route.path);
			expect.soft(response?.status()).toBe(200);

			const canonical = `${siteOrigin}${route.path}`;
			// Reads straight from the DOM so a missing tag is null right away instead of a 30 second wait.
			const attr = (selector: string, name = "content") =>
				page.evaluate(
					([sel, attribute]) => document.querySelector(sel)?.getAttribute(attribute) ?? null,
					[selector, name] as const,
				);

			// <title>: present, a sensible length, and unique across templates.
			const title = await page.title();
			expect.soft(title.length, "title length").toBeGreaterThan(5);
			expect.soft(title.length, "title length").toBeLessThanOrEqual(70);
			expect.soft(seenTitles.get(title), `title "${title}" is also used on`).toBeUndefined();
			seenTitles.set(title, route.path);
			await expect.soft(page.locator("head title")).toHaveCount(1);

			// Meta description: present and not copy-pasted between pages.
			const description = await attr('head meta[name="description"]');
			expect.soft(description?.length ?? 0, "meta description length").toBeGreaterThan(20);
			expect.soft(description?.length ?? 0, "meta description length").toBeLessThanOrEqual(200);
			expect
				.soft(seenDescriptions.get(description ?? ""), "description is duplicated from")
				.toBeUndefined();
			seenDescriptions.set(description ?? "", route.path);

			// Canonical: exactly one, absolute, production origin, trailing slash.
			await expect.soft(page.locator('head link[rel="canonical"]')).toHaveCount(1);
			expect.soft(await attr('head link[rel="canonical"]', "href")).toBe(canonical);

			// Indexable: no stray noindex.
			const robots = await attr('head meta[name="robots"]');
			expect.soft(robots ?? "", "robots meta").not.toContain("noindex");

			// Open Graph and Twitter.
			expect.soft(await attr('head meta[property="og:title"]')).toBeTruthy();
			expect.soft(await attr('head meta[property="og:description"]')).toBeTruthy();
			expect.soft(await attr('head meta[property="og:url"]')).toBe(canonical);
			expect.soft(await attr('head meta[property="og:site_name"]')).toBeTruthy();
			expect
				.soft(await attr('head meta[property="og:type"]'))
				.toBe("type" in route && route.type === "article" ? "article" : "website");
			expect.soft(await attr('head meta[name="twitter:card"]')).toMatch(/^summary/);
			const ogImage = await attr('head meta[property="og:image"]');
			if (ogImage) expect.soft(ogImage, "og:image must be absolute").toMatch(/^https?:\/\//);

			// JSON-LD: every block parses and declares schema.org.
			const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
			expect.soft(blocks.length, "JSON-LD blocks").toBeGreaterThan(0);
			const types = blocks.map((block) => {
				const data = JSON.parse(block) as { "@context"?: string; "@type"?: string };
				expect.soft(data["@context"]).toBe("https://schema.org");
				return data["@type"];
			});
			if (route.path === "/")
				expect.soft(types).toEqual(expect.arrayContaining(["WebSite", "Organization"]));
			else expect.soft(types, "inner pages carry breadcrumbs").toContain("BreadcrumbList");
			if ("type" in route && route.path.startsWith("/blog/"))
				expect.soft(types).toContain("BlogPosting");

			// Feed discovery.
			expect
				.soft(await attr('head link[rel="alternate"][type="application/rss+xml"]', "href"))
				.toBe("/rss.xml");
		});
	}
});

test("robots.txt allows crawling and points at the sitemap", async ({ request }) => {
	const response = await request.get("/robots.txt");
	expect(response.status()).toBe(200);
	expect(response.headers()["content-type"]).toContain("text/plain");
	const body = await response.text();
	expect(body).toMatch(/^User-agent: \*/m);
	expect(body, "must not block the whole site").not.toMatch(/^Disallow: \/\s*$/m);
	expect(body).toContain("Disallow: /_emdash/");
	expect(body).toContain(`Sitemap: ${siteOrigin}/sitemap.xml`);
});

test("sitemap.xml lists every tested page by its canonical URL", async ({ request }) => {
	const response = await request.get("/sitemap.xml");
	expect(response.status()).toBe(200);
	expect(response.headers()["content-type"]).toContain("xml");
	const body = await response.text();
	const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
	expect(locs.length).toBeGreaterThan(0);
	expect(new Set(locs).size, "duplicate sitemap entries").toBe(locs.length);

	for (const loc of locs) {
		expect(loc.startsWith(`${siteOrigin}/`), `${loc} is not on the canonical origin`).toBe(true);
		expect(loc.endsWith("/"), `${loc} has no trailing slash`).toBe(true);
	}
	expect(locs, "the home page is listed as /, not /home/").not.toContain(`${siteOrigin}/home/`);

	// Archive pages are navigational, so they are deliberately not in the sitemap.
	for (const route of routes.filter((item) => !item.path.includes("/category/"))) {
		expect(locs, `${route.path} is missing from the sitemap`).toContain(
			`${siteOrigin}${route.path}`,
		);
	}
});

test("rss.xml is a valid feed with items", async ({ request }) => {
	const response = await request.get("/rss.xml");
	expect(response.status()).toBe(200);
	expect(response.headers()["content-type"]).toContain("xml");
	const body = await response.text();
	expect(body).toContain("<rss");
	expect(body).toMatch(/<item>[\s\S]*<title>[\s\S]*<link>[^<]+\/<\/link>[\s\S]*<pubDate>/);
});

test.describe("URL hygiene", () => {
	test("a URL without its trailing slash 301s to the canonical one", async ({ request }) => {
		const response = await request.get("/about?utm_source=test", { maxRedirects: 0 });
		expect(response.status()).toBe(301);
		expect(response.headers().location).toMatch(/\/about\/\?utm_source=test$/);
	});

	test("/home/ 301s to /", async ({ request }) => {
		const response = await request.get("/home/", { maxRedirects: 0 });
		expect(response.status()).toBe(301);
		expect(new URL(response.headers().location ?? "", siteOrigin).pathname).toBe("/");
	});

	test("WordPress-style URLs 301 to their new homes", async ({ request }) => {
		for (const [from, to] of [
			["/feed/", "/rss.xml"],
			["/category/news/", "/blog/category/news/"],
			["/tag/wordpress/", "/blog/tag/wordpress/"],
		] as const) {
			const response = await request.get(from, { maxRedirects: 0 });
			expect(response.status(), `${from} status`).toBe(301);
			expect(
				new URL(response.headers().location ?? "", siteOrigin).pathname,
				`${from} target`,
			).toBe(to);
		}
	});

	test("unknown URLs return a real 404 that is not indexable", async ({ page }) => {
		const response = await page.goto("/this-page-does-not-exist/");
		expect(response?.status()).toBe(404);
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
	});

	test("the admin is never indexable", async ({ request }) => {
		const response = await request.get("/_emdash/admin/login");
		expect(response.headers()["x-robots-tag"]).toContain("noindex");
	});
});

test.describe("non-production hostnames", () => {
	// The loopback IP reaches the same local server under a hostname that is not
	// the canonical one, which is exactly what a workers.dev preview URL looks
	// like. The preview server listens only on the address `localhost` resolves
	// to (often ::1), and ignores --host, so look that address up.
	test.skip(!siteOrigin.includes("localhost"), "only meaningful against the local build");
	let previewOrigin = "";
	test.beforeAll(async () => {
		const { address, family } = await lookup("localhost");
		previewOrigin = siteOrigin.replace("localhost", family === 6 ? `[${address}]` : address);
	});

	test("pages are served with X-Robots-Tag: noindex", async ({ request }) => {
		const response = await request.get(`${previewOrigin}/`);
		expect(response.status()).toBe(200);
		expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
	});

	test("robots.txt disallows everything", async ({ request }) => {
		const body = await (await request.get(`${previewOrigin}/robots.txt`)).text();
		expect(body).toMatch(/^Disallow: \/\s*$/m);
	});

	test("canonical still points at production", async ({ page }) => {
		await page.goto(`${previewOrigin}/about/`);
		await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
			"href",
			`${siteOrigin}/about/`,
		);
	});

	test("the production hostname is not marked noindex", async ({ request }) => {
		const response = await request.get("/");
		expect(response.headers()["x-robots-tag"]).toBeUndefined();
	});
});
