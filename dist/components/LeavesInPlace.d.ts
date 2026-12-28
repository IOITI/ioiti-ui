import type { ReactElement, Ref } from 'react';
export interface LeavesInPlaceProps {
    /** What leaves: one element, its entrance and its exit its own. */
    children: ReactElement<{
        ref?: Ref<HTMLElement>;
    }>;
}
/**
 * Its child, once another takes its place, is where it was and as large, over what is laid out without it. As framer's
 * `popLayout`, written on the element itself: framer adds a style sheet to the page for each, takes it away after, and at
 * both Safari styles the whole page again (300 ms on a page of 23,000 elements).
 */
export declare function LeavesInPlace({ children }: LeavesInPlaceProps): import("react").JSX.Element;
