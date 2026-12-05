/**
 * Color tokens, in one place so they can be contrast-checked.
 *
 * `src/styles.css` must carry the same values. `bun run test` in this package
 * fails if the two drift apart or if a pair below drops under WCAG 2.2 AA.
 * When you rebrand for a client, change the values here and in styles.css,
 * then run the test.
 */
export const tokens = {
	light: {
		background: "#ffffff",
		foreground: "#09090b",
		card: "#f9fafb",
		"card-foreground": "#09090b",
		muted: "#f4f4f5",
		"muted-foreground": "#52525b",
		primary: "#09090b",
		"primary-foreground": "#fafafa",
		secondary: "#f4f4f5",
		"secondary-foreground": "#18181b",
		destructive: "#dc2626",
		"destructive-foreground": "#fafafa",
		border: "#e4e4e7",
		input: "#71717a",
		ring: "#09090b",
	},
	dark: {
		background: "#09090b",
		foreground: "#fafafa",
		card: "#18181b",
		"card-foreground": "#fafafa",
		muted: "#27272a",
		"muted-foreground": "#a1a1aa",
		primary: "#fafafa",
		"primary-foreground": "#18181b",
		secondary: "#27272a",
		"secondary-foreground": "#fafafa",
		destructive: "#f87171",
		"destructive-foreground": "#09090b",
		border: "#27272a",
		input: "#71717a",
		ring: "#d4d4d8",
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
];
