import { getEmDashCollection, getSiteSettings } from "emdash";

/** Where each routable collection lives. Keep in step with urlPattern in seed/seed.json. */
export const routes = {
	work: {
		index: "/work/",
		label: "Work",
		entry: (slug: string) => `/work/${slug}/`,
		/** Page 1 is the index. Later pages are /work/page/2/ and so on. */
		page: (n: number) => (n <= 1 ? "/work/" : `/work/page/${n}/`),
	},
} as const;

/** Collections ordered by the editor's "Order" field. */
export function getOrdered<T extends "testimonials" | "team" | "faqs">(
	collection: T,
	limit?: number,
) {
	return getEmDashCollection(collection, { orderBy: { sort_order: "asc" }, limit });
}

/** The intro on /work/ when there is no "work" page. */
export const WORK_INTRO = "Websites I have designed and built for clients.";

/** Work entries on each page of /work/ when Settings > Reading has no "posts per page" value. */
const DEFAULT_PER_PAGE = 12;

/** Work entries, most recently published first. Change an entry's published date to move it. */
export function getWork(limit?: number) {
	return getEmDashCollection("work", { orderBy: { published_at: "desc" }, limit });
}

/** One numbered page of work entries, for /work/ and /work/page/N/. */
/** The page size comes from "posts per page" in Settings > Reading. */
export async function getWorkPage(page: number) {
	const { postsPerPage } = await getSiteSettings();
	const perPage = postsPerPage && postsPerPage > 0 ? postsPerPage : DEFAULT_PER_PAGE;
	return getEmDashCollection("work", {
		orderBy: { published_at: "desc" },
		limit: perPage,
		offset: (page - 1) * perPage,
	});
}
