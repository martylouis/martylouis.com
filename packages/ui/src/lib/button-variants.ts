import { cva, type VariantProps } from "class-variance-authority";

/**
 * Shared by the React <Button> and the zero-JS Astro <ButtonLink>,
 * so links and buttons look the same without shipping React for a link.
 */
export const buttonVariants = cva(
	"inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap no-underline transition-colors disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				primary: "bg-primary text-primary-foreground hover:bg-primary/90",
				secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
				outline: "border border-input bg-background text-foreground hover:bg-muted",
				ghost: "text-foreground hover:bg-muted",
				link: "text-primary underline underline-offset-4 hover:no-underline",
				destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
			},
			size: {
				sm: "min-h-9 px-3 text-sm",
				md: "min-h-11 px-4 text-base",
				lg: "min-h-12 px-6 text-lg",
				icon: "size-11",
			},
		},
		defaultVariants: { variant: "primary", size: "md" },
	},
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
