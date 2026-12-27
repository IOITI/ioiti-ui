import type { HTMLAttributes, ReactNode } from 'react';
import type { Way } from '../lib/way.js';
export interface PassageProps extends HTMLAttributes<HTMLDivElement> {
    /** What it shows, by a name of its own: another name, and it goes from the one to the other. */
    of: string | number;
    /** The side what comes is on, beside what it replaces (`useWay`). */
    way: Way;
    children: ReactNode;
}
/**
 * A box of which one view at a time is shown (a tab's, a step's), and which goes from one to the next: the next comes from
 * the side it is on as the other fades, without waiting for it, and the box glides to its height. What it shows is in the
 * page, and in use, from the first moment; what leaves is out of reach.
 */
export declare function Passage({ of, way, children, ...box }: PassageProps): import("react").JSX.Element;
