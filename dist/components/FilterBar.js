import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FILTER_BAR } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { Room } from './Room.js';
/**
 * The controls that govern what is under them, in one row that wraps: the tabs, the filters, the search of a list;
 * then, at its end, a range of days or an export. Above a page's content (under its PageHeader), or in a panel.
 */
export function FilterBar({ children, end, align = 'center', label, className }) {
    const named = label ? { role: 'group', 'aria-label': label } : {};
    if (end === undefined || end === null || end === false) {
        return (_jsx(Room, { ...named, className: cn(FILTER_BAR[align], className), children: children }));
    }
    return (_jsxs("div", { ...named, className: cn(FILTER_BAR[align], FILTER_BAR.split, className), children: [_jsx(Room, { className: FILTER_BAR.start[align], children: children }), _jsx("div", { className: FILTER_BAR.ends, children: end })] }));
}
