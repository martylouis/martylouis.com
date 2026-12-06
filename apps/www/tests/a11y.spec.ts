import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { site } from "../site.config.ts";
import { routes } from "./routes.ts";

/**
 * WCAG 2.2 AA floor. A serious or critical axe violation on any template, in
 * either theme, fails the build. Moderate and minor findings are printed so
 * they get looked at, but they don't block. With `contrast: "warn"` in
 * site.config.ts, color-contrast violations are printed too, not blocking.
 *
 * axe can only find what is machine-checkable (roughly a third of WCAG), so the
 * keyboard tests below cover the behaviour it can't see.
 */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const BLOCKING = new Set(["serious", "critical"]);
const isBlocking = (violation: { id: string; impact?: string | null }) =>
	BLOCKING.has(violation.impact ?? "") &&
	!(site.contrast === "warn" && violation.id === "color-contrast");

/** Resolves once every interactive island has hydrated, so key presses reach real handlers. */
async function hydrated(page: Page) {
	await page.waitForFunction(() => document.querySelector("astro-island[ssr]") === null);
}

async function expectNoBlockingViolations(page: Page, label: string) {
	const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
	const describe = (list: typeof violations) =>
		list.map((violation) => ({
			rule: violation.id,
			impact: violation.impact,
			help: violation.help,
			nodes: violation.nodes.map((node) => node.target.join(" ")).slice(0, 5),
		}));

	const advisory = violations.filter((violation) => !isBlocking(violation));
	if (advisory.length > 0) {
		console.warn(
			`${label}: non-blocking axe findings`,
			JSON.stringify(describe(advisory), null, 2),
		);
	}
	const blocking = violations.filter(isBlocking);
	expect(describe(blocking), `${label}: serious or critical WCAG 2.2 AA violations`).toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
	test.describe(`axe, ${scheme} theme`, () => {
		test.use({ colorScheme: scheme });

		for (const route of routes) {
			test(`${route.name} (${route.path})`, async ({ page }) => {
				await page.goto(route.path);
				await expect(page.locator("html")).toHaveClass(scheme === "dark" ? /dark/ : /^(?!.*dark)/);
				await expectNoBlockingViolations(page, `${route.path} [${scheme}]`);
			});
		}
	});
}

test.describe("page structure", () => {
	for (const route of routes) {
		test(`${route.path} has landmarks and one h1`, async ({ page }) => {
			await page.goto(route.path);
			await expect(page.getByRole("banner")).toHaveCount(1);
			await expect(page.getByRole("main")).toHaveCount(1);
			await expect(page.getByRole("contentinfo")).toHaveCount(1);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			await expect(page.locator("html")).toHaveAttribute("lang", /^[a-z]{2}/);

			// Every nav landmark needs its own name, or screen reader users can't tell them apart.
			const names = await page
				.getByRole("navigation")
				.evaluateAll((navs) =>
					navs
						.filter((nav) => (nav as HTMLElement).offsetParent !== null)
						.map((nav) => nav.getAttribute("aria-label") ?? ""),
				);
			expect(names.every(Boolean), `unnamed nav landmark in ${JSON.stringify(names)}`).toBe(true);
			expect(new Set(names).size, `duplicate nav names in ${JSON.stringify(names)}`).toBe(
				names.length,
			);
		});
	}
});

test.describe("keyboard", () => {
	test("skip link is the first tab stop and moves focus to main", async ({ page }) => {
		await page.goto("/");
		await page.keyboard.press("Tab");
		const skipLink = page.getByRole("link", { name: "Skip to content" });
		await expect(skipLink).toBeFocused();
		await expect(skipLink).toBeInViewport();
		await page.keyboard.press("Enter");
		await expect(page.getByRole("main")).toBeFocused();
	});

	test("focus is visible, with a ring that meets 2.4.13", async ({ page }) => {
		await page.goto("/");
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
		const outline = await page.evaluate(() => {
			const style = getComputedStyle(document.activeElement as Element);
			return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
		});
		expect(outline.style).toBe("solid");
		expect(outline.width).toBeGreaterThanOrEqual(2);
	});

	test("FAQ answers open from the keyboard", async ({ page }) => {
		await page.goto("/");
		const question = page.locator("details > summary").first();
		test.skip((await question.count()) === 0, "no FAQ block on the home page");
		await question.focus();
		await page.keyboard.press("Enter");
		await expect(page.locator("details").first()).toHaveAttribute("open", "");
	});

	test("theme toggle reports its state and switches theme", async ({ page }) => {
		await page.goto("/");
		await hydrated(page);
		const toggle = page.getByRole("button", { name: "Dark mode" });
		await expect(toggle).toHaveAttribute("aria-pressed", "false");
		await toggle.focus();
		await page.keyboard.press("Enter");
		await expect(toggle).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator("html")).toHaveClass(/dark/);
	});
});

test.describe("mobile menu", () => {
	test.skip(({ isMobile }) => !isMobile, "the menu button only exists on small screens");

	test("opens, traps focus, passes axe, and Escape returns focus", async ({ page }) => {
		await page.goto("/");
		await hydrated(page);
		const trigger = page.getByRole("button", { name: "Open menu" });
		await trigger.focus();
		await page.keyboard.press("Enter");

		const dialog = page.getByRole("dialog", { name: "Menu" });
		await expect(dialog).toBeVisible();
		await expectNoBlockingViolations(page, "mobile menu open");

		// Tab well past the last item. Focus may pass through Base UI's focus guard
		// on its way back to the top, as it does in a native modal dialog, but it
		// must never land on the page behind the menu.
		const visited = new Set<string>();
		for (let i = 0; i < 12; i++) {
			await page.keyboard.press("Tab");
			const where = await page.evaluate(() => {
				const active = document.activeElement;
				return {
					behind: Boolean(active?.closest("header, main, footer")),
					label: active?.closest("[role=dialog]")
						? (active.textContent || active.getAttribute("aria-label") || "").trim()
						: "",
				};
			});
			expect(where.behind, `focus reached the page behind the menu after ${i + 1} tabs`).toBe(
				false,
			);
			if (where.label) visited.add(where.label);
		}
		// Every link in the menu was reachable, first to last.
		expect([...visited]).toEqual(expect.arrayContaining(["Work", "About"]));

		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(trigger).toBeFocused();
	});

	test("touch targets are at least 24 by 24 CSS pixels (2.5.8)", async ({ page }) => {
		await page.goto("/");
		const small = await page
			.locator("header a, header button, footer a, main a, main button, summary")
			.evaluateAll((elements) =>
				elements
					.filter((element) => (element as HTMLElement).offsetParent !== null)
					.map((element) => ({
						text: element.textContent?.trim().slice(0, 40),
						box: element.getBoundingClientRect(),
					}))
					.filter(({ box }) => box.width > 0 && (box.width < 24 || box.height < 24))
					.map(({ text, box }) => `${text}: ${Math.round(box.width)}x${Math.round(box.height)}`),
			);
		expect(small).toEqual([]);
	});
});

test.describe("reduced motion", () => {
	test.use({ reducedMotion: "reduce" });

	test("transitions and smooth scrolling are switched off", async ({ page }) => {
		await page.goto("/");
		const result = await page.evaluate(() => {
			const longest = [...document.querySelectorAll("body *")].reduce((max, element) => {
				const style = getComputedStyle(element);
				const durations = `${style.transitionDuration},${style.animationDuration}`
					.split(",")
					.map((value) =>
						value.trim().endsWith("ms")
							? Number.parseFloat(value)
							: Number.parseFloat(value) * 1000,
					);
				return Math.max(max, ...durations.filter(Number.isFinite));
			}, 0);
			return { longest, scroll: getComputedStyle(document.documentElement).scrollBehavior };
		});
		expect(result.longest).toBeLessThanOrEqual(1);
		expect(result.scroll).toBe("auto");
	});
});
