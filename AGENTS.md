# Working in this repo

One client's monorepo. `apps/www` is their main site (Astro + EmDash on Cloudflare). Other sites and apps sit beside it in `apps/`, each named for what it is. `packages/ui` holds tokens and components, exported as source. `packages/config` holds tooling presets. The README covers setup and features. This file is what you need to avoid breaking things.

Paths below say `apps/www`. The same rules apply to every site created from it.

## Commands

- `bun install` then `bun run seed` once. `bun run dev` to work.
- Before you call something done: `bun run check`. It formats, lints, typechecks and runs the accessibility and SEO checks against a production build. See `.claude/skills/verify-site`.
- Root commands run for every app. Add `--filter=@repo/<name>` for one, for example `bun run verify --filter=@repo/www`.
- Use Bun to install and to run scripts. Astro and Wrangler binaries run under Node. Never start Wrangler with `bun --bun`.

## Rules that are easy to break

1. **Dependencies go in the catalog.** Add the version to `workspaces.catalog` in the root `package.json` and reference it as `"catalog:"` in the package. No version numbers in `apps/*` or `packages/*`.
2. **Tailwind is imported once**, in `apps/www/src/styles/global.css`. `packages/ui/src/styles.css` has `@source "."` so classes used only in the ui package are kept. Don't add a second `@import "tailwindcss"`.
3. **`packages/ui` has no build step.** It exports `.astro` and `.tsx` source, with `astro`, `react`, `react-dom` and `@base-ui/react` as peer dependencies. Don't add a bundler.
4. **React packages used by `packages/ui` must be pre-bundled for SSR.** If a ui component imports a new `@base-ui/react/*` entry or another React library, add it to `vite.ssr.optimizeDeps.include` in `apps/www/astro.config.mjs`. Otherwise the dev server loads a second copy of React and every hook throws "Invalid hook call".
5. **Don't set `trailingSlash: "always"`.** It breaks the EmDash admin API. The slash rule lives in `apps/www/src/middleware.ts`.
6. **Build internal links with a trailing slash**, and build canonical or sitemap URLs with `canonicalUrl()` from `apps/www/src/lib/site.ts`.
7. **Colors come from tokens.** Use `bg-primary`, `text-muted-foreground` and so on. A new color pair goes in `packages/ui/src/lib/tokens.ts` with a contrast check, not in a class as a raw hex value. When contrast is set to `"warn"` (`contrastPolicy` in `tokens.ts`, `contrast` in `site.config.ts`), the theme is below AA on purpose. Don't change token values to make the warnings pass. A designer fixes them by hand, one token at a time. Report the warnings and leave the values alone.
8. **Interactive widgets use Base UI**, not hand-written ARIA. Prefer no JavaScript where HTML does the job (`<details>`, links styled as buttons).
9. **Every page renders through `layouts/Base.astro`** with a real `title` and `description`, so it gets the skip link, landmarks, canonical, Open Graph and JSON-LD.
10. **A new kind of page gets a line in `apps/www/tests/routes.ts`.**
11. **Sites don't import from each other.** Anything two sites both need goes in `packages/`. Each site has its own Worker, database, bucket and CMS, and its own port in `site.config.ts`.
12. **Add a site with `bun run new:site`**, not by copying a folder by hand. It sets the name, slug, URL and a free port.
13. **`packages/ui` stays free of CMS imports.** No `emdash` in it, so an app on another stack can use it.

## EmDash

- Schema lives in the database. `apps/www/seed/seed.json` only applies to an empty one. After changing it locally, delete `apps/www/.wrangler` and run `bun run seed`.
- `apps/www/emdash-env.d.ts` is generated when the dev server starts. Don't edit it. Commit it when the schema changes.
- `entry.id` is the slug, for URLs. `entry.data.id` is the database id, for API calls.
- Image fields are objects. Render them with `Image` from `emdash/ui`.
- Images in `seed.json` use `$media` with a `url` that points at the production media file (`/_emdash/api/media/file/<storage key>`). Don't use `$media.file`: local dev runs in workerd, which can't read the seed folder, so EmDash skips the image. Don't commit image copies to the repo.
- Look up EmDash docs with the `emdash-docs` MCP server in `.mcp.json` when you need to verify an API, hook, config option, or pattern. Prefer the docs over assumptions from training data, because the docs show the current published behaviour. If the MCP server is not available, use https://docs.emdashcms.com/llms.txt.

## Formatting

oxfmt formats everything, `.astro` files included, and sorts Tailwind classes. There is no Prettier. The preset is `packages/config/oxfmt.mjs`, re-exported by the root `oxfmt.config.ts`. Run `bun run format`.
