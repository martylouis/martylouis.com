import { defineMiddleware } from "astro:middleware";

import { isProductionHost, withTrailingSlash } from "./lib/site.ts";

const BLOCK_ALL_ROBOTS = "User-agent: *\nDisallow: /\n";

/**
 * Canonical URL hygiene that should hold no matter what an editor does:
 *
 * - Any hostname other than the production one (workers.dev previews, staging,
 *   localhost) is served with `X-Robots-Tag: noindex, nofollow` and a
 *   robots.txt that disallows everything, so a preview can never be indexed.
 * - The admin and API are never indexable, on any host.
 *
 * - Public page URLs always end in a slash. The slashless form is 301 redirected,
 *   so there is one indexable URL per page and WordPress-style permalinks keep
 *   working. Files (/rss.xml) and EmDash's own routes are left alone.
 *
 * Editor-managed 301s are handled by EmDash's own redirect middleware, which
 * matches a source with or without its trailing slash.
 */
export const onRequest = defineMiddleware(async (context, next) => {
	const production = isProductionHost(context.url);
	const { pathname } = context.url;

	if (!production && pathname === "/robots.txt") {
		return new Response(BLOCK_ALL_ROBOTS, {
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"Cache-Control": "no-store",
				"X-Robots-Tag": "noindex, nofollow",
			},
		});
	}

	const isRead = context.request.method === "GET" || context.request.method === "HEAD";
	if (isRead && !pathname.startsWith("/_") && !pathname.startsWith("/.well-known/")) {
		const slashed = withTrailingSlash(pathname);
		if (slashed !== pathname) {
			return context.redirect(`${slashed}${context.url.search}`, 301);
		}
	}

	const response = await next();

	if (!production || pathname.startsWith("/_emdash")) {
		response.headers.set("X-Robots-Tag", "noindex, nofollow");
	}
	if (!response.headers.has("X-Content-Type-Options")) {
		response.headers.set("X-Content-Type-Options", "nosniff");
	}
	if (!response.headers.has("Referrer-Policy")) {
		response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	}
	return response;
});
