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
		foreground: "#0f172a",
		card: "#ffffff",
		"card-foreground": "#0f172a",
		muted: "#f1f5f9",
		"muted-foreground": "#475569",
		primary: "#1d4ed8",
		"primary-foreground": "#ffffff",
		secondary: "#e2e8f0",
		"secondary-foreground": "#0f172a",
		destructive: "#b91c1c",
		"destructive-foreground": "#ffffff",
		border: "#cbd5e1",
		input: "#64748b",
		ring: "#1d4ed8",
	},
	dark: {
		background: "#0b1120",
		foreground: "#f1f5f9",
		card: "#111a2e",
		"card-foreground": "#f1f5f9",
		muted: "#1e293b",
		"muted-foreground": "#a3b1c6",
		primary: "#93c5fd",
		"primary-foreground": "#0b1120",
		secondary: "#1e293b",
		"secondary-foreground": "#f1f5f9",
		destructive: "#fca5a5",
		"destructive-foreground": "#0b1120",
		border: "#334155",
		input: "#7c8ba1",
		ring: "#93c5fd",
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
