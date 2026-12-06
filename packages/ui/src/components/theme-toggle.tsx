import { Toggle } from "@base-ui/react/toggle";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { buttonVariants } from "../lib/button-variants.ts";
import { cn } from "../lib/utils.ts";

export interface ThemeToggleProps {
	label?: string;
	className?: string;
}

/**
 * Light and dark switch. The pressed state is exposed as aria-pressed by Base UI.
 * The choice is stored in a cookie so the inline script in <ThemeScript> can
 * apply it before first paint.
 */
/** The <html> class is the source of truth, so the toggle stays right if anything else changes it. */
function subscribe(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
	return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");
const isDarkOnServer = () => false;

function setTheme(dark: boolean) {
	document.documentElement.classList.toggle("dark", dark);
	document.cookie = `theme=${dark ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
}

export function ThemeToggle({ label = "Dark mode", className }: ThemeToggleProps) {
	const dark = useSyncExternalStore(subscribe, isDark, isDarkOnServer);

	return (
		<Toggle
			aria-label={label}
			pressed={dark}
			onPressedChange={setTheme}
			className={cn(buttonVariants({ variant: "ghost", size: "icon" }), className)}
		>
			{dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
		</Toggle>
	);
}
