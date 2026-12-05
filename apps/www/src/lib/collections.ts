import { getEmDashCollection } from "emdash";

/** Where each routable collection lives. Keep in step with urlPattern in seed/seed.json. */
export const routes = {
	projects: { index: "/work/", label: "Work", entry: (slug: string) => `/work/${slug}/` },
} as const;

/** Collections ordered by the editor's "Order" field. */
export function getOrdered<T extends "projects" | "testimonials" | "team" | "faqs">(
	collection: T,
	limit?: number,
) {
	return getEmDashCollection(collection, { orderBy: { sort_order: "asc" }, limit });
}
