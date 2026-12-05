/**
 * Fails when a color token pair drops below WCAG 2.2 AA, or when
 * src/styles.css no longer matches src/lib/tokens.ts.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
	nonTextPairs,
	textPairs,
	tokens,
	type ThemeName,
	type TokenName,
} from "../src/lib/tokens.ts";

function luminance(hex: string): number {
	const channels = [1, 3, 5].map((i) => {
		const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];
	return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number];
	return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(fileURLToPath(new URL("../src/styles.css", import.meta.url)), "utf8");
const blocks: Record<ThemeName, string> = {
	light: css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "",
	dark: css.match(/\.dark\s*\{([^}]*)\}/)?.[1] ?? "",
};

const failures: string[] = [];

for (const theme of Object.keys(tokens) as ThemeName[]) {
	for (const [name, value] of Object.entries(tokens[theme])) {
		const inCss = blocks[theme].match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
		if (inCss?.toLowerCase() !== value) {
			failures.push(
				`${theme}: --${name} is ${inCss ?? "missing"} in styles.css but ${value} in tokens.ts`,
			);
		}
	}

	const check = (pairs: ReadonlyArray<readonly [TokenName, TokenName]>, min: number) => {
		for (const [fg, bg] of pairs) {
			const ratio = contrast(tokens[theme][fg], tokens[theme][bg]);
			const line = `${theme.padEnd(5)} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (needs ${min}:1)`;
			if (ratio < min) failures.push(line);
			else console.log(`ok   ${line}`);
		}
	};
	check(textPairs, 4.5);
	check(nonTextPairs, 3);
}

if (failures.length > 0) {
	console.error(`\n${failures.length} contrast problem(s):`);
	for (const failure of failures) console.error(`FAIL ${failure}`);
	process.exit(1);
}
console.log("\nAll color tokens meet WCAG 2.2 AA.");
