import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "../lib/utils.ts";

export function Accordion({ className, ...props }: ComponentProps<typeof BaseAccordion.Root>) {
	return (
		<BaseAccordion.Root
			data-slot="accordion"
			className={cn("flex w-full flex-col", className)}
			{...props}
		/>
	);
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof BaseAccordion.Item>) {
	return (
		<BaseAccordion.Item
			data-slot="accordion-item"
			className={cn("border-b", className)}
			{...props}
		/>
	);
}

type AccordionTriggerProps = ComponentProps<typeof BaseAccordion.Trigger> & {
	/** Heading level for the wrapping element. Pick the one that fits the page outline. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
};

export function AccordionTrigger({
	className,
	children,
	headingLevel = 3,
	...props
}: AccordionTriggerProps) {
	const Heading = `h${headingLevel}` as const;
	return (
		<BaseAccordion.Header render={<Heading />} className="flex">
			<BaseAccordion.Trigger
				data-slot="accordion-trigger"
				className={cn(
					"group flex min-h-11 flex-1 items-center justify-between gap-4 py-4 text-left text-base font-medium hover:underline",
					className,
				)}
				{...props}
			>
				{children}
				<ChevronDown
					aria-hidden="true"
					className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180"
				/>
			</BaseAccordion.Trigger>
		</BaseAccordion.Header>
	);
}

export function AccordionPanel({
	className,
	children,
	...props
}: ComponentProps<typeof BaseAccordion.Panel>) {
	return (
		<BaseAccordion.Panel
			data-slot="accordion-panel"
			className="h-(--accordion-panel-height) overflow-hidden text-base transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0"
			{...props}
		>
			<div className={cn("pb-4 text-muted-foreground", className)}>{children}</div>
		</BaseAccordion.Panel>
	);
}
