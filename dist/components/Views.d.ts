import type { HTMLAttributes, ReactNode } from 'react';
/** The props of `Views`. */
export interface ViewsProps extends HTMLAttributes<HTMLDivElement> {
    /** The view shown, by its name. */
    value: string;
    /** The names of the views in their order: the next one comes from its side. Without it, they fade in their place. */
    order?: readonly string[];
    /** The view shown, drawn by the page. */
    children: ReactNode;
}
/**
 * A box of which one view is shown at a time, chosen by something of the page's own: a `SegmentedControl`, a form's step,
 * a day. The next one comes from its side as the one before fades, and the box glides to its height; it is in use from the
 * first moment. Under `Tabs`, a `TabPanel` does as much and is the panel of its tab.
 */
export declare function Views({ value, order, children, ...box }: ViewsProps): import("react").JSX.Element;
