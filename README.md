# Client monorepo starter

One repository per client, holding every site and app that client has. It starts with one site that would otherwise be built on WordPress, and more can be added beside it, on the same stack or a different one.

Editors get pages built from blocks, a blog, menus, forms, redirects and an SEO panel. Developers get Astro, React and Tailwind, deployed to Cloudflare Workers, with a shared design system and shared tooling.

Use this repository as a GitHub template. Each client gets their own copy.

## What's in it

| Path              | What it is                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/www`        | The client\'s main site. Astro 7 with [EmDash](https://emdashcms.com) as the CMS, on Cloudflare Workers with D1 for data and R2 for media. |
| `apps/*`          | Further sites and apps, each in a folder named for what it is: `docs`, `blog`, `portal`. Add one with `bun run new:site`.                  |
| `packages/ui`     | Design tokens, Astro layout primitives and Base UI React components. Exported as source, so there is no build step.                        |
| `packages/config` | Shared TypeScript, oxlint and oxfmt presets.                                                                                               |

Tooling is Bun workspaces and Turborepo. Dependency versions live in one place, the `catalog` in the root `package.json`, and every package refers to them with `catalog:`.

## Requirements

- Bun 1.4 or newer, for installs and running scripts
- Node, current LTS. Astro and Wrangler run under Node, because Wrangler is not reliable on the Bun runtime yet.

## Start a client site

```bash
bun install
bun run init:client     # asks for the client name, slug and live URL
bun run seed            # creates local data and a Dev Admin user
bun run dev
```

The site is at http://localhost:4321 and the admin is at http://localhost:4321/_emdash/admin. In development, open http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin to sign in as the Dev Admin without a passkey.

Local data lives in `apps/www/.wrangler`. Delete that folder and run `bun run seed` to start again.

## More than one site

```bash
bun run new:site --name docs --title "Acme Docs" --url https://docs.acme.com
bun install
bun run seed --filter=@repo/docs
bun run dev --filter=@repo/docs
```

`new:site` copies `apps/www` into `apps/docs` and gives the copy its own identity. Each site is separate where it matters:

- its own Worker, D1 database and R2 bucket, named `<client>-<site>`
- its own CMS, so its own admin, users, content, forms and redirects
- its own `site.config.ts`, seed and tests
- its own local port, so every site can run at the same time

What sites share is `packages/ui` and `packages/config`. A change to a shared package is checked against, and deployed to, every site that uses it.

Every root command runs for all sites. Add `--filter=@repo/<name>` to run it for one.

An app on a different stack goes in `apps/` the same way. Give it `dev`, `build`, `typecheck`, `test` and `deploy` scripts and it joins the same pipeline. It can use `@repo/ui` if it uses React or Astro with Tailwind, and the presets in `@repo/config` either way.

## Commands

| Command                 | What it does                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `bun run dev`           | Start the dev server                                                                     |
| `bun run build`         | Production build                                                                         |
| `bun run seed`          | Create local data for every site                                                         |
| `bun run verify`        | For every site: seed, build, then run the accessibility and SEO checks against the build |
| `bun run new:site`      | Add another site for this client                                                         |
| `bun run check`         | Everything CI runs: format, lint, typecheck, contrast and `verify`                       |
| `bun run format`        | oxfmt, for every file type including `.astro`                                            |
| `bun run lint`          | oxlint                                                                                   |
| `bun run ui:add <name>` | Add a shadcn component (Base UI flavor) to `packages/ui`                                 |

## What editors can change

Everything below is edited in the admin, with no deploy.

- **Pages** are a stack of blocks: hero, features, text and image, stats, testimonials, pricing, FAQ, logo wall, call to action, contact options, rich text, a form, and a list of entries from any collection below.
- **Posts** with categories and tags, at `/blog/`.
- **Services** at `/services/`, and **case studies** at `/work/`.
- **Testimonials**, **team** and **FAQs**, shown wherever a page uses the "Collection list" block.
- **Menus**: the header and three footer columns. Give a header item the CSS class `button` to make it the call-to-action button.
- **Forms**, built under Forms. Submissions are stored and can notify by email.
- **Redirects**, the SEO panel on each entry, and site settings such as title, logo and social links.

The page whose slug is `home` is the home page.

## SEO

- One canonical URL per page: production origin, trailing slash, no query string. The slashless form returns a 301.
- `/sitemap.xml` is built from the same function as the canonical tags, so the two always match. Entries set to noindex are left out.
- `/robots.txt` and `/rss.xml` are generated.
- Open Graph, Twitter and JSON-LD (`WebSite`, `Organization`, `BreadcrumbList`, `BlogPosting`, `Service`, `FAQPage`) are emitted for you.
- Any hostname other than `url` in `apps/www/site.config.ts` is served with `X-Robots-Tag: noindex, nofollow` and a robots.txt that disallows everything. That covers `workers.dev` previews and staging hosts.
- The seed ships WordPress redirects for `/feed/`, `/category/…`, `/tag/…` and `/author/…`. Add the client's old URLs under Redirects in the admin. Patterns such as `/old-blog/[...path]` are supported.

Trailing slashes are enforced in `apps/www/src/middleware.ts`, not with Astro's `trailingSlash: "always"`. Astro would apply that setting to EmDash's admin API too, and the admin calls those endpoints without a slash.

## Accessibility

The floor is WCAG 2.2 AA, and it is built into `packages/ui` so it carries to every client:

- A skip link, one `main`, named `nav` landmarks and one `h1` per page.
- One visible focus ring, defined once in `styles.css`.
- Color tokens in light and dark that are contrast-checked by `bun run --cwd packages/ui test`. Tokens can be hex or oklch.
- `prefers-reduced-motion` turns transitions off, including Base UI's.
- Interactive islands (mobile menu, theme toggle, dialog, accordion) are built on Base UI, which supplies the keyboard and ARIA behaviour.
- FAQs use native `<details>`, so they work without JavaScript.

`bun run verify` runs axe on every template in light and dark, on desktop and mobile, and fails on any serious or critical violation. With `contrast: "warn"` in `site.config.ts`, color contrast is reported but does not fail. It also checks keyboard behaviour that axe can't see. Automated checks find only part of what WCAG covers, so do a manual keyboard and screen reader pass before a launch.

### Contrast as a warning

A theme can start below AA and be fixed by a designer one token at a time. Set `contrastPolicy = "warn"` in `packages/ui/src/lib/tokens.ts` and `contrast: "warn"` in `apps/www/site.config.ts`. The token test and the axe checks then print contrast problems but pass. Every other check still fails. `bun run init:client` and `bun run new:site` set both back to `"error"`. Set them back to `"error"` when the last pair passes.

## Rebranding for a client

1. Change the color values in `packages/ui/src/lib/tokens.ts` and the matching ones in `packages/ui/src/styles.css`. A shadcn preset (`shadcn apply --preset <code> --only theme`) can't run in `packages/ui`, because it has no framework. Apply it in a scratch Vite app and copy the oklch values.
2. Run `bun run --cwd packages/ui test`. It fails if the two files disagree. It also fails if a pair is under AA, unless contrast is set to warn (see above).
3. Change `--radius` and the font variables in `styles.css` as needed.

## Forms and email

The seed script creates a `contact` form for local work. On a live site, create the form under Forms in the admin with the slug `contact`.

- **Turnstile**: add the site key and secret key on the Forms plugin's settings page (Plugins → Forms → Settings), then set the form's spam protection to Turnstile. Saving the secret key needs the `EMDASH_ENCRYPTION_KEY` Worker secret. Make one with `npx emdash secrets generate`, add it with `wrangler secret put EMDASH_ENCRYPTION_KEY`, and keep a copy in a password manager. The database does not hold it.
- **Email**: onboard the sender domain under Email Service in the Cloudflare dashboard, set `email.from` in `apps/www/site.config.ts`, and uncomment `send_email` in `apps/www/wrangler.jsonc`.

### Notification emails

The forms plugin emails each address in a form's `notifyEmails` setting when a submission arrives. The form editor has no field for that setting yet. EmDash has an open pull request that adds it: [emdash-cms/emdash#3976](https://github.com/emdash-cms/emdash/pull/3976). Until it is released, set the addresses in the database. Run this from `apps/www`, with the form's slug and the addresses:

```sh
npx wrangler d1 execute <database-name> --remote --command "UPDATE _plugin_storage SET data = json_set(data, '$.settings.notifyEmails', json('[\"person@example.com\"]')) WHERE plugin_id = 'emdash-forms' AND collection = 'forms' AND json_extract(data, '$.slug') = 'contact'"
```

- Do this for each form. A new form starts with an empty list, but **Duplicate** in the admin copies the settings, list included.
- Saving the form in the admin keeps the list.
- Leave **Daily digest** off. With it on, the plugin sends a daily summary in place of an email for each submission.
- Once a plugin release includes #3976, edit the list in the form editor and remove this section.

## Deploying

Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets. Merging to `main` runs the checks, then deploys the sites that the merge changed. A change in `packages/ui` or `packages/config` counts as a change to every site that uses it. A site's first deploy creates the D1 database and R2 bucket named in its `wrangler.jsonc`.

After a site's first deploy, open `/_emdash/admin` on it to create the first admin account with a passkey.

Set the repository variable `PREVIEW_DEPLOYS` to `true` to deploy a [Worker Preview](https://developers.cloudflare.com/workers/previews/) of each changed site for every pull request. A preview shares that site's production database and bucket.

To deploy one site by hand: `bun run deploy --filter=@repo/www`.

## Moving a site from WordPress

1. Export the WordPress content (Tools, Export) and import it under Import in the admin. EmDash converts Gutenberg blocks to its own format.
2. Rebuild key landing pages with blocks.
3. Add redirects for any URL whose path changed. Posts move from `/post-name/` to `/blog/post-name/` unless you change the URL pattern.
4. Run `bun run verify`, then check the live URLs in Search Console after launch.

See the [EmDash WordPress migration guide](https://docs.emdashcms.com/migration/from-wordpress/).

## Adding things

- **A UI component**: `bun run ui:add dialog` pulls the shadcn Base UI version into `packages/ui/src/components`. Import it as `@repo/ui/components/dialog`.
- **A block**: add it to `blockTypes` and the page's `allowedTypes` in `apps/www/seed/seed.json`, write the component in `apps/www/src/components/blocks`, and register it in `PageBlocks.astro`. On an existing site, add the block type in the admin as well, because the seed only applies to an empty database.
- **A kind of page**: add the route under `apps/www/src/pages`, then add one example path to `apps/www/tests/routes.ts` so the checks cover it.
- **A site**: `bun run new:site`. See "More than one site" above.

## Credits

The block schema and the EmDash wiring in `apps/www` are adapted from the official [EmDash marketing template](https://github.com/emdash-cms/templates) (MIT). The monorepo layout follows patterns from `Indivar/astro-fleet`, Turborepo's `with-tailwind` example and `bejamas/ui`.
