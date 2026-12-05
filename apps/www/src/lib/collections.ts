import { getEmDashCollection } from "emdash";

/** Where each routable collection lives. Keep in step with urlPattern in seed/seed.json. */
export const routes = {
	posts: { index: "/blog/", label: "Blog", entry: (slug: string) => `/blog/${slug}/` },
	services: {
		index: "/services/",
		label: "Services",
		entry: (slug: string) => `/services/${slug}/`,
	},
	case_studies: { index: "/work/", label: "Work", entry: (slug: string) => `/work/${slug}/` },
} as const;

export const POSTS_PER_PAGE = 12;

/** Collections ordered by the editor's "Order" field. */
export function getOrdered<T extends "services" | "testimonials" | "team" | "faqs">(
	collection: T,
	limit?: number,
) {
	return getEmDashCollection(collection, { orderBy: { sort_order: "asc" }, limit });
}

export function getLatest<T extends "posts" | "case_studies">(collection: T, limit?: number) {
	return getEmDashCollection(collection, { orderBy: { published_at: "desc" }, limit });
}
