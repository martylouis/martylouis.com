declare namespace App {
	interface Locals {
		/** The breadcrumbs after Home, set by PageView so the hero block can render PageHeader. */
		breadcrumbs?: Array<{ label: string; path: string }>;
		/** False on page 2 and later of a list, so the last breadcrumb links to page 1. */
		lastCrumbIsCurrent?: boolean;
	}
}
