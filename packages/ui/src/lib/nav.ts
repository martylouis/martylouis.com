/** A navigation link. Matches the shape EmDash menus resolve to, without depending on EmDash. */
export interface NavItem {
	label: string;
	url: string;
	target?: string;
	children?: NavItem[];
}

/** rel value for links that open a new tab. */
export function relFor(target: string | undefined): string | undefined {
	return target === "_blank" ? "noopener noreferrer" : undefined;
}

function normalize(path: string): string {
	const clean = path.split(/[?#]/)[0] ?? "/";
	return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean || "/";
}

/** True when `url` is the page being viewed, ignoring a trailing slash. Same-page anchors never match. */
export function isCurrent(url: string, currentPath: string): boolean {
	if (!url.startsWith("/") || url.includes("#")) return false;
	return normalize(url) === normalize(currentPath);
}
