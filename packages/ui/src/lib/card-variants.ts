import { cva, type VariantProps } from "class-variance-authority";

/**
 * Shared by the React <Card> and the zero-JS Astro <Card>. The surface follows
 * shadcn base-vega (rounded-xl, bg-card, a soft ring and shadow-xs).
 */
export const cardVariants = cva(
	"flex flex-col overflow-hidden rounded-xl text-card-foreground shadow-xs ring-1 ring-foreground/10",
	{
		variants: {
			variant: {
				default: "bg-card",
				/** Selected or featured, such as the highlighted pricing plan. */
				highlighted: "bg-card ring-2 ring-primary",
				/** A solid panel in the primary colour, such as a call to action. */
				primary: "bg-primary text-primary-foreground ring-0",
			},
			padding: {
				none: "",
				md: "p-6",
				lg: "px-6 py-12 sm:px-12",
			},
		},
		defaultVariants: { variant: "default", padding: "md" },
	},
);

export type CardVariants = VariantProps<typeof cardVariants>;
