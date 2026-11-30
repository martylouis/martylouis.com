// Prettier only formats .astro files in this repo. Everything else is oxfmt's job.
// Keep the style options here in step with oxfmt.json.

/** @type {import("prettier").Config} */
const config = {
	printWidth: 100,
	useTabs: true,
	semi: true,
	singleQuote: false,
	trailingComma: "all",
	plugins: ["prettier-plugin-astro", "prettier-plugin-tailwindcss"],
	tailwindStylesheet: "./apps/www/src/styles/global.css",
	tailwindFunctions: ["cn", "cva", "clsx"],
	overrides: [{ files: "*.astro", options: { parser: "astro" } }],
};

export default config;
