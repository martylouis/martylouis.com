import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";

import { buttonVariants, type ButtonVariants } from "../lib/button-variants.ts";
import { cn } from "../lib/utils.ts";

export type ButtonProps = ComponentProps<typeof BaseButton> & ButtonVariants;

export function Button({ className, variant, size, ...props }: ButtonProps) {
	return (
		<BaseButton
			data-slot="button"
			className={cn(buttonVariants({ variant, size }), className)}
			{...props}
		/>
	);
}
