/**
 * Avatar classes from shadcn base-vega, shared by the React <Avatar> and the
 * app's zero-JS avatar (which renders CMS images, so it lives in the app).
 */
export const avatarClasses = {
	root: "group/avatar relative flex shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
	image: "aspect-square size-full rounded-full object-cover",
	fallback:
		"flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground",
} as const;
