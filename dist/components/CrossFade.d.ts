import type { ReactNode } from 'react';
export interface CrossFadeProps {
    /** What it shows, by a name of its own: another name, and the one fades out as the other fades in. */
    of: string;
    className?: string;
    children: ReactNode;
}
/**
 * What becomes something else in its place: a status its next one, a title another. What was there from the start is simply
 * there. What it stands in is positioned (`relative`): the one that leaves stays where it was, out of what is laid out.
 */
export declare function CrossFade({ of, className, children }: CrossFadeProps): import("react").JSX.Element;
