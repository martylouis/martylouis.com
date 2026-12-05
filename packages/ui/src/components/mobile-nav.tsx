import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import type { KeyboardEvent } from "react";

import { buttonVariants } from "../lib/button-variants.ts";
import { isCurrent, relFor, type NavItem } from "../lib/nav.ts";
import { cn } from "../lib/utils.ts";

export interface MobileNavProps {
	items: NavItem[];
	/** Items rendered as buttons under the links, such as a "Get a quote" call to action. */
	actions?: NavItem[];
	currentPath: string;
	label?: string;
	openLabel?: string;
	closeLabel?: string;
}

const NO_ACTIONS: NavItem[] = [];

const TABBABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab inside the open menu. Base UI's end focus guard sends focus to
 * <body> after the last item, and from there it reaches the page behind.
 */
function wrapTab(event: KeyboardEvent<HTMLDivElement>) {
	if (event.key !== "Tab") return;
	const items = [...event.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)];
	const first = items[0];
	const last = items.at(-1);
	if (!first || !last) return;
	if (event.shiftKey && document.activeElement === first) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && document.activeElement === last) {
		event.preventDefault();
		first.focus();
	}
}

/**
 * Small-screen navigation. Base UI's Dialog gives us the focus trap, Escape to
 * close, focus return to the trigger and scroll lock. The one addition is
 * wrapTab, which closes a gap in its focus trap.
 */
export function MobileNav({
	items,
	actions = NO_ACTIONS,
	currentPath,
	label = "Menu",
	openLabel = "Open menu",
	closeLabel = "Close menu",
}: MobileNavProps) {
	return (
		<BaseDialog.Root>
			<BaseDialog.Trigger
				aria-label={openLabel}
				className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}
			>
				<Menu aria-hidden="true" />
			</BaseDialog.Trigger>
			<BaseDialog.Portal>
				<BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
				<BaseDialog.Popup
					onKeyDown={wrapTab}
					className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,100%)] flex-col gap-2 overflow-y-auto border-l bg-background p-4 text-foreground shadow-xl transition-transform duration-200 data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full"
				>
					<div className="flex items-center justify-between">
						<BaseDialog.Title className="text-lg font-semibold">{label}</BaseDialog.Title>
						<BaseDialog.Close
							aria-label={closeLabel}
							className={buttonVariants({ variant: "ghost", size: "icon" })}
						>
							<X aria-hidden="true" />
						</BaseDialog.Close>
					</div>
					<nav aria-label={label}>
						<ul className="flex flex-col">
							{items.map((item) => (
								<li key={`${item.url}-${item.label}`}>
									<NavLink item={item} currentPath={currentPath} />
									{item.children && item.children.length > 0 && (
										<ul className="ml-4 flex flex-col border-l pl-2">
											{item.children.map((child) => (
												<li key={`${child.url}-${child.label}`}>
													<NavLink item={child} currentPath={currentPath} />
												</li>
											))}
										</ul>
									)}
								</li>
							))}
						</ul>
					</nav>
					{actions.length > 0 && (
						<div className="mt-2 flex flex-col gap-2">
							{actions.map((action) => (
								<a
									key={`${action.url}-${action.label}`}
									href={action.url}
									target={action.target}
									rel={relFor(action.target)}
									className={buttonVariants({ variant: "primary" })}
								>
									{action.label}
								</a>
							))}
						</div>
					)}
				</BaseDialog.Popup>
			</BaseDialog.Portal>
		</BaseDialog.Root>
	);
}

function NavLink({ item, currentPath }: { item: NavItem; currentPath: string }) {
	const current = isCurrent(item.url, currentPath);
	return (
		<a
			href={item.url}
			target={item.target}
			rel={relFor(item.target)}
			aria-current={current ? "page" : undefined}
			className={cn(
				"flex min-h-11 items-center rounded-md px-3 text-base no-underline hover:bg-muted",
				current && "font-semibold text-primary",
			)}
		>
			{item.label}
		</a>
	);
}
