/**
 * Checks that src/styles.css matches src/lib/tokens.ts (always fails if not),
 * and reports token pairs below WCAG 2.2 AA. Those fail the test only when
 * contrastPolicy in tokens.ts is "error"; with "warn" they are printed.
 * Colors may be hex or oklch(), with an optional alpha.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
	contrastPolicy,
	nonTextPairs,
	textPairs,
	tokens,
	type ThemeName,
	type TokenName,
} from "../src/lib/tokens.ts";

type Rgba = [number, number, number, number];

/** Parses #rrggbb or oklch(L C H [/ A[%]]) to sRGB channels 0..1 plus alpha. */
function parse(color: string): Rgba {
	const value = color.trim().toLowerCase();
	if (/^#[0-9a-f]{6}$/.test(value)) {
		const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(value.slice(i, i + 2), 16) / 255);
		return [r!, g!, b!, 1];
	}
	const m = value.match(
		/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/,
	);
	if (!m) throw new Error(`Unsupported color: ${color}`);
	const lightness = Number(m[1]) / (m[2] ? 100 : 1);
	const chroma = Number(m[3]);
	const hue = (Number(m[4]) * Math.PI) / 180;
	const alpha = m[5] === undefined ? 1 : Number(m[5]) / (m[6] ? 100 : 1);
	const a = chroma * Math.cos(hue);
	const b = chroma * Math.sin(hue);
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const mm = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const linear = [
		4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
	];
	const [r, g, bl] = linear.map((c) => {
		const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
		return Math.min(1, Math.max(0, v));
	});
	return [r!, g!, bl!, alpha];
}

/** Blends a color with alpha onto an opaque background. */
function flatten(color: Rgba, background: Rgba): Rgba {
	const [r, g, b, a] = color;
	return [
		r * a + background[0] * (1 - a),
		g * a + background[1] * (1 - a),
		b * a + background[2] * (1 - a),
		1,
	];
}

function luminance([r, g, b]: Rgba): number {
	const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: Rgba, b: Rgba): number {
	const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number];
	return (hi + 0.05) / (lo + 0.05);
}

const normalize = (v: string) => v.trim().toLowerCase().replace(/\s+/g, " ");

const css = readFileSync(fileURLToPath(new URL("../src/styles.css", import.meta.url)), "utf8");
const blocks: Record<ThemeName, string> = {
	light: css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "",
	dark: css.match(/\.dark\s*\{([^}]*)\}/)?.[1] ?? "",
};

const drift: string[] = [];
const contrastProblems: string[] = [];

for (const theme of Object.keys(tokens) as ThemeName[]) {
	for (const [name, value] of Object.entries(tokens[theme])) {
		const inCss = blocks[theme].match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1];
		if (inCss === undefined || normalize(inCss) !== normalize(value)) {
			drift.push(
				`${theme}: --${name} is ${inCss ?? "missing"} in styles.css but ${value} in tokens.ts`,
			);
		}
	}

	const background = parse(tokens[theme].background);
	const resolve = (name: TokenName) => flatten(parse(tokens[theme][name]), background);
	const check = (pairs: ReadonlyArray<readonly [TokenName, TokenName]>, min: number) => {
		for (const [fg, bg] of pairs) {
			const surface = resolve(bg);
			const ratio = contrast(flatten(parse(tokens[theme][fg]), surface), surface);
			const line = `${theme.padEnd(5)} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (needs ${min}:1)`;
			if (ratio < min) contrastProblems.push(line);
			else console.log(`ok   ${line}`);
		}
	};
	check(textPairs, 4.5);
	check(nonTextPairs, 3);
}

if (drift.length > 0) {
	console.error(`\n${drift.length} token(s) differ between styles.css and tokens.ts:`);
	for (const line of drift) console.error(`DIFF ${line}`);
}

if (contrastProblems.length > 0) {
	const label = contrastPolicy === "warn" ? "WARN" : "FAIL";
	const log = contrastPolicy === "warn" ? console.warn : console.error;
	log(
		`\n${contrastProblems.length} pair(s) below WCAG 2.2 AA (contrastPolicy: "${contrastPolicy}"):`,
	);
	for (const line of contrastProblems) log(`${label} ${line}`);
} else {
	console.log("\nAll color tokens meet WCAG 2.2 AA.");
}

if (drift.length > 0 || (contrastPolicy === "error" && contrastProblems.length > 0))
	process.exit(1);
