import { getEmDashCollection } from "emdash";

/** Where each routable collection lives. Keep in step with urlPattern in seed/seed.json. */
export const routes = {
	projects: { index: "/work/", label: "Work", entry: (slug: string) => `/work/${slug}/` },
} as const;

/** Collections ordered by the editor's "Order" field. */
export function getOrdered<T extends "testimonials" | "team" | "faqs">(
	collection: T,
	limit?: number,
) {
	return getEmDashCollection(collection, { orderBy: { sort_order: "asc" }, limit });
}

/** Projects, most recently published first. Change a project's published date to move it. */
export function getProjects(limit?: number) {
	return getEmDashCollection("projects", { orderBy: { published_at: "desc" }, limit });
}
