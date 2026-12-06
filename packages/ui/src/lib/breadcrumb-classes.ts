/**
 * shadcn base-vega breadcrumb classes, shared by the React <Breadcrumb> parts
 * and the zero-JS Astro <Breadcrumbs>, so both look the same.
 */
export const breadcrumbClasses = {
	list: "flex flex-wrap items-center gap-1.5 text-sm wrap-break-word text-muted-foreground sm:gap-2.5",
	item: "inline-flex items-center gap-1.5",
	/** min-h-6 keeps a 24px target (WCAG 2.5.8). */
	link: "inline-flex min-h-6 items-center transition-colors hover:text-foreground",
	page: "font-normal text-foreground",
	separator: "[&>svg]:size-3.5",
	ellipsis: "flex size-5 items-center justify-center [&>svg]:size-4",
} as const;
