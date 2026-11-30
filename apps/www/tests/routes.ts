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
	{ path: "/about/", name: "page with team list" },
	{ path: "/contact/", name: "page with form" },
	{ path: "/privacy/", name: "text page" },
	{ path: "/blog/", name: "blog index" },
	{ path: "/blog/welcome/", name: "blog post", type: "article" },
	{ path: "/blog/category/news/", name: "category archive" },
	{ path: "/services/", name: "services index" },
	{ path: "/services/design/", name: "service" },
	{ path: "/work/", name: "case study index" },
	{ path: "/work/riverside-clinic/", name: "case study", type: "article" },
] as const;

/** The canonical origin the build was made for. Must match SITE_URL at build time. */
export const siteOrigin = (
	process.env.SITE_URL ??
	process.env.BASE_URL ??
	`http://localhost:${site.port}`
).replace(/\/+$/, "");
