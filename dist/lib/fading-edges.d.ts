import type { RefObject } from 'react';
/** The sides where there is more: `start`, `end`. `moved` once it has scrolled: a side then fades in, not as it is drawn. */
export declare const MORE_ATTRIBUTE = "data-more";
/** Set while the table's first column stays in sight, its width beside it as `--first-column` (finish.css). */
export declare const FIRST_STAYS_ATTRIBUTE = "data-first-stays";
/** What is watched beside the edges. */
export interface EdgesOptions {
    /** The first column of the table it holds stays in sight as the others scroll, where it leaves them room. */
    firstStays?: boolean;
}
/** Watches what *frame* holds beyond its edges, as it scrolls and as either is resized. Returns what ends the watch. */
export declare function watchEdges(frame: HTMLElement, { firstStays }?: EdgesOptions): () => void;
/** Has the element of *ref* fade on the side where there is more. */
export declare function useFadingEdges(ref: RefObject<HTMLElement | null>, { firstStays }?: EdgesOptions): void;
