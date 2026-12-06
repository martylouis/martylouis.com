/**
 * Color tokens, in one place so they can be contrast-checked. Values are hex
 * or oklch (with an optional `/ alpha`, blended onto the background).
 *
 * `src/styles.css` must carry the same values. `bun run test` in this package
 * fails if the two drift apart. A pair below WCAG 2.2 AA fails too, unless
 * `contrastPolicy` is "warn". When you rebrand for a client, change the values
 * here and in styles.css, then run the test.
 */

/**
 * "error" fails the test on any AA contrast problem (the default for a new
 * client). "warn" prints the problems but passes: use it while a designer
 * fixes a theme one token at a time. Keep it in step with `contrast` in
 * apps/www/site.config.ts, which does the same for the axe checks.
 */
export const contrastPolicy: "error" | "warn" = "warn";

export const tokens = {
	light: {
		background: "oklch(1 0 0)",
		foreground: "oklch(0.148 0.004 228.8)",
		card: "oklch(1 0 0)",
		"card-foreground": "oklch(0.148 0.004 228.8)",
		muted: "oklch(0.963 0.002 197.1)",
		"muted-foreground": "oklch(0.56 0.021 213.5)",
		primary: "oklch(0.218 0.008 223.9)",
		"primary-foreground": "oklch(0.987 0.002 197.1)",
		secondary: "oklch(0.963 0.002 197.1)",
		"secondary-foreground": "oklch(0.218 0.008 223.9)",
		popover: "oklch(1 0 0)",
		"popover-foreground": "oklch(0.148 0.004 228.8)",
		accent: "oklch(0.963 0.002 197.1)",
		"accent-foreground": "oklch(0.218 0.008 223.9)",
		destructive: "oklch(0.577 0.245 27.325)",
		"destructive-foreground": "#fafafa",
		border: "oklch(0.925 0.005 214.3)",
		input: "oklch(0.925 0.005 214.3)",
		ring: "oklch(0.723 0.014 214.4)",
	},
	dark: {
		background: "oklch(0.148 0.004 228.8)",
		foreground: "oklch(0.987 0.002 197.1)",
		card: "oklch(0.218 0.008 223.9)",
		"card-foreground": "oklch(0.987 0.002 197.1)",
		muted: "oklch(0.275 0.011 216.9)",
		"muted-foreground": "oklch(0.723 0.014 214.4)",
		primary: "oklch(0.925 0.005 214.3)",
		"primary-foreground": "oklch(0.218 0.008 223.9)",
		secondary: "oklch(0.275 0.011 216.9)",
		"secondary-foreground": "oklch(0.987 0.002 197.1)",
		popover: "oklch(0.218 0.008 223.9)",
		"popover-foreground": "oklch(0.987 0.002 197.1)",
		accent: "oklch(0.275 0.011 216.9)",
		"accent-foreground": "oklch(0.987 0.002 197.1)",
		destructive: "oklch(0.704 0.191 22.216)",
		"destructive-foreground": "#09090b",
		border: "oklch(1 0 0 / 10%)",
		input: "oklch(1 0 0 / 15%)",
		ring: "oklch(0.56 0.021 213.5)",
	},
} as const;

export type ThemeName = keyof typeof tokens;
export type TokenName = keyof (typeof tokens)["light"];

/** Text pairs need 4.5:1 (WCAG 1.4.3). */
export const textPairs: ReadonlyArray<readonly [TokenName, TokenName]> = [
	["foreground", "background"],
	["card-foreground", "card"],
	["muted-foreground", "background"],
	["muted-foreground", "muted"],
	["muted-foreground", "card"],
	["primary-foreground", "primary"],
	["primary", "background"],
	["primary", "muted"],
	["secondary-foreground", "secondary"],
	["popover-foreground", "popover"],
	["accent-foreground", "accent"],
	["muted-foreground", "popover"],
	["destructive-foreground", "destructive"],
	["destructive", "background"],
];

/** Focus rings and control boundaries need 3:1 against what they sit on (WCAG 1.4.11, 2.4.13). */
export const nonTextPairs: ReadonlyArray<readonly [TokenName, TokenName]> = [
	["ring", "background"],
	["ring", "muted"],
	["ring", "card"],
	["input", "background"],
	["input", "card"],
	["ring", "popover"],
];
