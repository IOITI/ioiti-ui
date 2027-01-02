import type { HTMLAttributes, ReactNode } from 'react';
export interface UnfoldProps extends HTMLAttributes<HTMLElement> {
    /** The element it is, one that may stand where it does (a `span` in a paragraph). */
    as?: 'div' | 'p' | 'span';
    /** What it says; nothing, and what it said folds away. */
    children: ReactNode;
}
/**
 * A message that comes into the flow of a page and goes from it (an error under its field), what is around it making room
 * for it. What it says at first is simply there, as is what replaces it while it is there.
 */
export declare function Unfold({ children, ...box }: UnfoldProps): import("react").JSX.Element;
