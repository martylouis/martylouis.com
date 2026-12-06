import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { badgeVariants, type BadgeVariants } from "../lib/badge-variants.ts";
import { cn } from "../lib/utils.ts";

function Badge({
	className,
	variant = "default",
	size,
	render,
	...props
}: useRender.ComponentProps<"span"> & BadgeVariants) {
	return useRender({
		defaultTagName: "span",
		props: mergeProps<"span">(
			{
				className: cn(badgeVariants({ variant, size }), className),
			},
			props,
		),
		render,
		state: {
			slot: "badge",
			variant,
		},
	});
}

export { Badge, badgeVariants };
