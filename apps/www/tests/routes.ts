import { site } from "../site.config.ts";

/**
 * The pages every check runs against. One of each template is enough: add a
 * path here when you add a new kind of page, not for every new entry.
 *
 * These exist in seed/seed.json. On a client site with different content,
 * point them at real pages of each type.
 */
export const routes = [
	{ path: "/", name: "home (blocks)" },
	{ path: "/about/", name: "text page" },
	{ path: "/privacy/", name: "text page" },
	{ path: "/uses/", name: "static page" },
	{ path: "/work/", name: "work index" },
	{ path: "/work/evanstire/", name: "work entry", type: "article" },
] as const;

/** The canonical origin the build was made for. Must match SITE_URL at build time. */
export const siteOrigin = (
	process.env.SITE_URL ??
	process.env.BASE_URL ??
	`http://localhost:${site.port}`
).replace(/\/+$/, "");
