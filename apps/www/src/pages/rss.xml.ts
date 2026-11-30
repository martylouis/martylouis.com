import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";

import { site } from "../../site.config.ts";
import { routes } from "../lib/collections.ts";
import { canonicalUrl, resolveSiteIdentity, SITE_ORIGIN } from "../lib/site.ts";

export const GET: APIRoute = async () => {
	const [settings, { entries: posts }] = await Promise.all([
		getSiteSettings(),
		getEmDashCollection("posts", { orderBy: { published_at: "desc" }, limit: 30 }),
	]);
	const { siteTitle, siteTagline } = resolveSiteIdentity(settings);

	const response = await rss({
		title: siteTitle,
		description: siteTagline || siteTitle,
		site: SITE_ORIGIN,
		trailingSlash: true,
		customData: `<language>${site.lang}</language>`,
		items: posts
			.filter((post) => post.data.publishedAt)
			.map((post) => ({
				title: post.data.title,
				link: canonicalUrl(routes.posts.entry(post.id)),
				pubDate: post.data.publishedAt ?? undefined,
				description: post.data.excerpt ?? undefined,
				author: post.data.byline?.displayName,
			})),
	});
	response.headers.set("Cache-Control", "public, max-age=3600");
	return response;
};
