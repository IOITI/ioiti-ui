import type { RefObject } from 'react';
/** The sides where there is more: `start`, `end`. `moved` once it has scrolled: a side then fades in, not as it is drawn. */
export declare const MORE_ATTRIBUTE = "data-more";
/** Watches what *frame* holds beyond its edges, as it scrolls and as either is resized. Returns what ends the watch. */
export declare function watchEdges(frame: HTMLElement): () => void;
/** Has the element of *ref* fade on the side where there is more. */
export declare function useFadingEdges(ref: RefObject<HTMLElement | null>): void;
