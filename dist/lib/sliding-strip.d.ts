import type { RefObject } from 'react';
/** By how many slots *next* moved along from *before*, told by when each starts: 0 where it did not, or kept none of them. */
export declare function movedAlong(before: readonly string[], next: readonly string[]): number;
/**
 * Moves the strip of *ref* along as its slots do. *slots* are its blocks as they are drawn: when each starts, and the classes
 * it has. What holds the strip cuts what goes past its ends.
 */
export declare function useSlidingStrip(ref: RefObject<HTMLElement | null>, slots: readonly {
    at: string;
    className: string;
}[]): void;
