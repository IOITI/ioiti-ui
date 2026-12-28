import type { RefObject } from 'react';
/**
 * How much of the foot of the page *element* takes, held there, in pixels: its height, and what is left under it. What
 * sticks there (a SaveBar) stands above its frame's own padding as well, which is the bar of a phone's room in a shell that
 * scrolls in its own frame. The toasts clear as much.
 */
export declare function footTaken(element: HTMLElement | null): number;
/**
 * How much of the foot of the window the toasts leave to *fields*, what is written in and sent (a PromptComposer), in pixels:
 * all that is under the top of one that stands where they would, nothing for one that is higher up, beside them, or not seen.
 * *foot* is where the foot of the window is, at its middle; *lift*, what they leave already; *above*, what else stands there
 * under a toast (what undoes a removal). Never so much that a toast would leave the window by its top.
 */
export declare function leftToFields(fields: readonly HTMLElement[], foot: {
    left: number;
    bottom: number;
}, { lift, above }: {
    lift: number;
    above: number;
}): number;
/** What sticks to the foot of the page, 16 px above it, and above the bar of a phone where that is over it. */
export declare const STICKS_AT_FOOT = "sticky bottom-[calc(var(--page-foot,0px)+1rem)]";
/**
 * Has *element*, which sticks to the foot of what scrolls it (`STICKS_AT_FOOT`), clear the bar of a phone in the page alone:
 * in a frame of the page's own, there is no bar over its foot.
 */
export declare function useSticksAtFoot(element: RefObject<HTMLElement | null>, shown?: boolean): void;
