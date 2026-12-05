import type { APIRoute } from "astro";

// EmDash would otherwise serve per-collection sitemaps here with slashless
// URLs. There is one sitemap on this site, so send crawlers to it.
export const GET: APIRoute = ({ redirect }) => redirect("/sitemap.xml", 301);
