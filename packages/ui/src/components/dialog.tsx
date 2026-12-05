import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonVariants } from "../lib/button-variants.ts";
import { cn } from "../lib/utils.ts";

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

type DialogContentProps = ComponentProps<typeof BaseDialog.Popup> & {
	/** Accessible name for the close button. */
	closeLabel?: string;
};

export function DialogContent({
	className,
	children,
	closeLabel = "Close",
	...props
}: DialogContentProps) {
	return (
		<BaseDialog.Portal>
			<BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
			<BaseDialog.Popup
				data-slot="dialog-content"
				className={cn(
					"fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-card p-6 text-card-foreground shadow-lg transition-all duration-200 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
					className,
				)}
				{...props}
			>
				{children}
				<BaseDialog.Close
					aria-label={closeLabel}
					className={cn(
						buttonVariants({ variant: "ghost", size: "icon" }),
						"absolute top-2 right-2",
					)}
				>
					<X aria-hidden="true" />
				</BaseDialog.Close>
			</BaseDialog.Popup>
		</BaseDialog.Portal>
	);
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof BaseDialog.Title>) {
	return <BaseDialog.Title className={cn("text-lg font-semibold", className)} {...props} />;
}

export function DialogDescription({
	className,
	...props
}: ComponentProps<typeof BaseDialog.Description>) {
	return <BaseDialog.Description className={cn("text-muted-foreground", className)} {...props} />;
}
