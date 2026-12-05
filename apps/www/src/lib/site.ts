import type { SiteSettings } from "emdash";

import { site } from "../../site.config.ts";

/** The production origin this build is for, from `site` in astro.config.mjs. No trailing slash. */
export const SITE_ORIGIN: string = new URL(import.meta.env.SITE ?? site.url).origin;

const PRODUCTION_HOST = new URL(SITE_ORIGIN).hostname;

/**
 * True only on the live hostname. Preview deploys (*.workers.dev), staging
 * hosts and other aliases all return false and are kept out of search engines.
 */
export function isProductionHost(url: URL): boolean {
	return url.hostname === PRODUCTION_HOST;
}

/** Adds the trailing slash this site uses everywhere. Leaves files like /rss.xml alone. */
export function withTrailingSlash(pathname: string): string {
	if (pathname.endsWith("/")) return pathname;
	const last = pathname.slice(pathname.lastIndexOf("/") + 1);
	return last.includes(".") ? pathname : `${pathname}/`;
}

/**
 * The one canonical URL for a path: production origin, trailing slash, no
 * query string or fragment. Previews canonicalise to production on purpose.
 */
export function canonicalUrl(pathname: string): string {
	return `${SITE_ORIGIN}${withTrailingSlash(pathname)}`;
}

/** Site identity from the admin's settings, with a fallback so the header always has a name. */
export function resolveSiteIdentity(settings: Partial<SiteSettings> | undefined) {
	return {
		siteTitle: settings?.title?.trim() || "Client Site",
		siteTagline: settings?.tagline?.trim() ?? "",
		siteLogo: settings?.logo?.url ? settings.logo : null,
		titleSeparator: settings?.seo?.titleSeparator?.trim() || "|",
	};
}

const SOCIAL_LABELS = {
	facebook: "Facebook",
	instagram: "Instagram",
	linkedin: "LinkedIn",
	youtube: "YouTube",
	twitter: "X",
	github: "GitHub",
} as const;

/** Social profiles from site settings as labelled links. Handles become full URLs where we can tell. */
export function socialLinks(settings: Partial<SiteSettings> | undefined) {
	const social = settings?.social ?? {};
	const bases: Record<string, string> = {
		twitter: "https://x.com/",
		github: "https://github.com/",
		instagram: "https://www.instagram.com/",
	};
	return (Object.keys(SOCIAL_LABELS) as Array<keyof typeof SOCIAL_LABELS>).flatMap((key) => {
		const value = social[key]?.trim();
		if (!value) return [];
		const url = /^https?:\/\//.test(value)
			? value
			: `${bases[key] ?? ""}${value.replace(/^@/, "")}`;
		return /^https?:\/\//.test(url) ? [{ label: SOCIAL_LABELS[key], url }] : [];
	});
}
