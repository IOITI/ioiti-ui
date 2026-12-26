import { jsx as _jsx } from "react/jsx-runtime";
import { PAGE_STACK } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useWay } from '../lib/way.js';
import { Passage } from './Passage.js';
/**
 * The view of the tab shown where the page draws it itself, under a `Tabs` with `renderContent={false}`: the next one comes
 * from its tab's side as the one before fades, and the box glides to its height, as in a `Tabs` that draws its content. The
 * panel of its tab, named by it; under tabs that are links, which lead to pages, no panel at all.
 */
export function TabPanel({ tabs, value, className, children }) {
    const way = useWay(value, tabs.map((tab) => tab.id));
    const panel = tabs.every((tab) => tab.href === undefined);
    return (_jsx(Passage, { of: value, way: way, ...(panel ? { role: 'tabpanel', 'aria-label': tabs.find((tab) => tab.id === value)?.label, tabIndex: 0 } : {}), children: _jsx("div", { className: cn(PAGE_STACK, className), children: children }) }));
}
