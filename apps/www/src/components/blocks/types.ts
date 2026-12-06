import type { BlockComponentProps } from "emdash/ui";

import type { PageContentBlock } from "../../../emdash-env";

/** Props for the component that renders one block type, e.g. BlockProps<"marketing_hero">. */
export type BlockOf<T extends PageContentBlock["_type"]> = Extract<PageContentBlock, { _type: T }>;
export type BlockProps<T extends PageContentBlock["_type"]> = BlockComponentProps<BlockOf<T>>;

/** A heading id that is unique per block, for aria-labelledby. */
export function headingId(blockKey: string): string {
	return `block-${blockKey}-heading`;
}
