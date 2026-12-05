import type { PageContentBlock } from "../../emdash-env";
import { SITE_ORIGIN } from "./site.ts";

type HeroBlock = Extract<PageContentBlock, { _type: "marketing_hero" }>;
type ImageValue = NonNullable<HeroBlock["image"]>;

function absoluteUrl(value: string): string | undefined {
	try {
		return new URL(value, SITE_ORIGIN).href;
	} catch {
		return undefined;
	}
}

/** Absolute URL for a CMS image, for og:image and JSON-LD. */
export function absoluteImageUrl(image: ImageValue | null | undefined): string | undefined {
	if (!image) return undefined;
	if (image.src) return absoluteUrl(image.src);
	// Only media in the site's own storage is served by the media file route.
	if ((image.provider ?? "local") !== "local") {
		return image.previewUrl ? absoluteUrl(image.previewUrl) : undefined;
	}
	const storageKey = typeof image.meta?.storageKey === "string" ? image.meta.storageKey : image.id;
	return `${SITE_ORIGIN}/_emdash/api/media/file/${storageKey}`;
}

/**
 * Fallbacks for getSeoMeta() from the page's first hero, used when the SEO
 * panel is empty: the subheadline describes the page and the photo is the
 * share image.
 */
export function heroSeoDefaults(blocks: PageContentBlock[] | undefined) {
	const hero = blocks?.find((block): block is HeroBlock => block._type === "marketing_hero");
	return {
		defaultDescription: hero?.subheadline?.trim() || undefined,
		defaultOgImage: absoluteImageUrl(hero?.image),
	};
}
