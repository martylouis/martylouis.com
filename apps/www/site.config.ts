/**
 * Settings for this one site. `bun run init:client` fills it in for a new
 * client, and `bun run new:site` writes one for each extra site.
 *
 * Things editors change (site title, logo, menus, SEO defaults) live in the
 * EmDash admin, not here.
 */
export const site = {
	/**
	 * Used for this site's Worker, D1 database and R2 bucket names. Lowercase,
	 * hyphens only. Each site has its own, so each has its own CMS and admin.
	 */
	slug: "martylouis-www",

	/**
	 * The live origin, with no trailing slash. Canonical URLs point here, and any
	 * other hostname (workers.dev previews, staging, localhost) is served with
	 * noindex so it never ends up in search results.
	 */
	url: "https://www.martylouis.com",

	/**
	 * Local port for `dev`, `preview` and the tests. Every site in the repo needs
	 * its own, so two can run side by side. `bun run new:site` picks the next free one.
	 */
	port: 4321,

	/** BCP 47 language tag for <html lang> and the RSS feed. */
	lang: "en",

	/**
	 * Transactional email through Cloudflare Email Sending: form notifications,
	 * admin invites and magic links. Leave `from` empty until the sender domain
	 * is onboarded in the Cloudflare dashboard and the `send_email` binding in
	 * wrangler.jsonc is uncommented.
	 */
	email: {
		from: "noreply@martylouis.com",
		fromName: "martylouis.com",
		replyTo: "marty@martylouis.com",
	},

	/**
	 * What the axe checks do with low color contrast. "error" fails the build on
	 * any serious contrast violation (the default for a new client). "warn" prints
	 * them but passes, while a designer fixes the theme one token at a time. Every
	 * other serious or critical violation still fails. Keep it in step with
	 * `contrastPolicy` in packages/ui/src/lib/tokens.ts.
	 */
	contrast: "warn" as "error" | "warn",
} as const;

export type SiteConfig = typeof site;
