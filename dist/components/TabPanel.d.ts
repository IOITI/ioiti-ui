import type { ReactNode } from 'react';
import type { TabItem } from './ui/animated-tabs.js';
/** The props of `TabPanel`. */
export interface TabPanelProps {
    /** The tabs of the `Tabs` it is under, the same list: their order says which side a view comes from, their words name it. */
    tabs: readonly Pick<TabItem, 'id' | 'label' | 'href'>[];
    /** The id of the tab shown. */
    value: string;
    /** The view of the tab shown, drawn by the page. */
    children: ReactNode;
    /** The classes of the box the view's parts are in: a page's column by default. */
    className?: string;
}
/**
 * The view of the tab shown where the page draws it itself, under a `Tabs` with `renderContent={false}`: the next one comes
 * from its tab's side as the one before fades, and the box glides to its height, as in a `Tabs` that draws its content. The
 * panel of its tab, named by it; under tabs that are links, which lead to pages, no panel at all.
 */
export declare function TabPanel({ tabs, value, className, children }: TabPanelProps): import("react").JSX.Element;
