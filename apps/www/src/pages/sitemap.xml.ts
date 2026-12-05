import type { APIRoute } from "astro";
import { getContentSeo, getEmDashCollection } from "emdash";

import { routes } from "../lib/collections.ts";
import { canonicalUrl } from "../lib/site.ts";

/**
 * One sitemap, built from the same canonicalUrl() the pages use, so every
 * <loc> matches the page's canonical link exactly: production origin, trailing
 * slash, and the home page listed as "/" rather than "/home".
 *
 * This replaces EmDash's built-in sitemap, which follows Astro's trailingSlash
 * setting. That setting has to stay "ignore" here (see astro.config.mjs).
 *
 * Entries marked noindex in the SEO panel are left out.
 */
const MAX_PER_COLLECTION = 2000;

interface SitemapUrl {
	loc: string;
	lastmod?: Date | null;
}

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

type Dated = { data: { updatedAt?: Date | null } };

function indexable<T extends Dated>(entries: T[]): T[] {
	return entries.filter((entry) => !getContentSeo(entry as never)?.noIndex);
}

function newest(entries: Dated[]): Date | null {
	return entries.reduce<Date | null>((latest, entry) => {
		const updated = entry.data.updatedAt ?? null;
		return updated && (!latest || updated > latest) ? updated : latest;
	}, null);
}

export const GET: APIRoute = async () => {
	const [pages, projects] = await Promise.all([
		getEmDashCollection("pages", { limit: MAX_PER_COLLECTION }),
		getEmDashCollection("projects", { limit: MAX_PER_COLLECTION }),
	]);

	const urls: SitemapUrl[] = [
		...indexable(pages.entries).map((entry) => ({
			loc: canonicalUrl(entry.id === "home" ? "/" : `/${entry.id}/`),
			lastmod: entry.data.updatedAt,
		})),
		{ loc: canonicalUrl(routes.projects.index), lastmod: newest(projects.entries) },
		...indexable(projects.entries).map((entry) => ({
			loc: canonicalUrl(routes.projects.entry(entry.id)),
			lastmod: entry.data.updatedAt,
		})),
	];

	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls.map(
			(url) =>
				`  <url><loc>${escapeXml(url.loc)}</loc>${
					url.lastmod ? `<lastmod>${url.lastmod.toISOString()}</lastmod>` : ""
				}</url>`,
		),
		"</urlset>",
		"",
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
