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

/**
 * Projects, newest "Launched" date first. Projects with no date come first, so
 * a new one is easy to spot until it gets a date. The date is only for order.
 */
export async function getProjects(limit?: number) {
	const result = await getEmDashCollection("projects", { orderBy: { launched: "desc" } });
	const undated = result.entries.filter((entry) => !entry.data.launched);
	const dated = result.entries.filter((entry) => entry.data.launched);
	return { ...result, entries: [...undated, ...dated].slice(0, limit) };
}
