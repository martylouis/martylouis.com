---
name: verify-site
description: Check a client site the way a visitor, a screen reader user and a search engine would. Use after changing anything in packages/ui, apps/www layouts, blocks, pages, middleware or the seed, and before any deploy. Runs the Playwright axe (WCAG 2.2 AA) and SEO smoke suites against the production build.
---

# Verify the site

The checks run against the built Worker, not the dev server, so they see what production will serve.

## Run it

From the repo root:

```bash
bun run verify
```

For every site in `apps/`, that seeds a local D1 database through EmDash's dev-only setup bypass, builds with the site's local URL as its canonical origin, serves the build, and runs the site's `tests`. It takes about a minute per site, and sites run in parallel. For one site, add `--filter=@repo/www`.

After the first run, iterate faster from the site's folder. The port is `port` in its `site.config.ts`:

```bash
SITE_URL=http://localhost:4321 bunx astro build && bun run test:only
bun run test:a11y      # accessibility only
bun run test:seo       # SEO only
```

If you changed color tokens, also run `bun run --cwd packages/ui test`. It fails when a token pair drops under AA contrast or when `styles.css` and `lib/tokens.ts` disagree.

To check a deployed site: `BASE_URL=https://www.client.com bun run --cwd apps/www test:only`.

## What a pass means

- No serious or critical axe violation on any template in `tests/routes.ts`, in light and dark, on desktop and mobile.
- One `main`, `banner`, `contentinfo` and `h1` per page, and every `nav` has a unique name.
- The skip link is the first tab stop and moves focus to `main`. Focus is visibly ringed.
- The mobile menu traps focus, closes on Escape and returns focus to its button.
- Touch targets are at least 24 by 24 CSS pixels. Reduced motion turns transitions off.
- Every template has a unique title and description, one canonical on the production origin with a trailing slash, Open Graph and Twitter tags, and JSON-LD that parses.
- `/robots.txt`, `/sitemap.xml` and `/rss.xml` are valid, and sitemap URLs match the canonicals.
- Slashless URLs and the seeded WordPress paths return 301. Unknown URLs return a real 404.
- Any hostname other than the production one is served noindex.

## When it fails

Read the failure before changing a test. These checks exist because the regressions they catch are invisible in normal review.

- An axe violation names the rule and the element. Fix the component in `packages/ui` or the block in `apps/www/src/components/blocks`. Do not add the rule to an ignore list.
- A duplicate or short description usually means a new page passed a hardcoded string to `<Base>`. Give it a real one.
- A canonical mismatch after a build usually means the build used a different `SITE_URL` than the tests.
- If a stale server is answering on the site's port, run `bunx astro preview stop` in that site's folder.

## When you add a new kind of page

Add one representative path to `apps/www/tests/routes.ts`. Every check then covers it. Add one path per template, not one per entry.

## What this does not cover

axe finds roughly a third of WCAG issues. Before a client launch, also tab through the site once, try it with a screen reader, and zoom to 200%. Real content needs a human check for alt text and heading wording.
