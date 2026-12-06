import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { cloudflareEmail } from "@emdash-cms/cloudflare/plugins";
import { formsPlugin } from "@emdash-cms/plugin-forms";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

import { site } from "./site.config.ts";

// SITE_URL lets CI and previews build against a different origin without editing site.config.ts.
const siteUrl = (process.env.SITE_URL || site.url).replace(/\/+$/, "");

const emailPlugins = site.email.from
	? [
			cloudflareEmail({
				from: { email: site.email.from, name: site.email.fromName || undefined },
				replyTo: site.email.replyTo || undefined,
			}),
		]
	: [];

export default defineConfig({
	site: siteUrl,
	server: { port: site.port },
	output: "server",
	// Public URLs always end in a slash (see src/middleware.ts), which matches
	// WordPress permalinks. That rule is NOT set here with trailingSlash: "always"
	// because Astro would apply it to EmDash's admin API too, and the admin calls
	// those endpoints without a slash.
	trailingSlash: "ignore",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [formsPlugin({ defaultSpamProtection: "turnstile" }), ...emailPlugins],
		}),
	],
	vite: {
		plugins: [tailwindcss()],
		resolve: {
			// @repo/ui ships source, so make sure it and the app share one copy of React and Base UI.
			dedupe: ["react", "react-dom", "@base-ui/react"],
		},
		ssr: {
			optimizeDeps: {
				// Pre-bundle everything @repo/ui's React components import. Left to be
				// discovered mid-render, these load as a second copy of React under the
				// Cloudflare dev runner and every hook call fails.
				include: [
					"react",
					"react/jsx-runtime",
					"react/jsx-dev-runtime",
					"react-dom",
					"react-dom/server",
					"@base-ui/react/accordion",
					"@base-ui/react/avatar",
					"@base-ui/react/button",
					"@base-ui/react/dialog",
					"@base-ui/react/merge-props",
					"@base-ui/react/toggle",
					"@base-ui/react/use-render",
					"@base-ui/react/checkbox",
					"@base-ui/react/input",
					"@base-ui/react/radio",
					"@base-ui/react/radio-group",
					"@base-ui/react/select",
					"@base-ui/react/separator",
					"@base-ui/react/switch",
					"lucide-react",
					"motion/react",
					"@calcom/embed-react",
					"class-variance-authority",
					"clsx",
					"tailwind-merge",
				],
			},
		},
	},
	devToolbar: { enabled: false },
});
