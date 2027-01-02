import { jsx as _jsx } from "react/jsx-runtime";
import { COLUMNS_GRID, COLUMNS_LAYOUT, COLUMNS_ROOM, COLUMNS_ROOM_LAYOUT } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
/**
 * Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or a list and its
 * side. At the page's gap, which the parts one under the other keep.
 */
export function Columns({ children, layout = 'halves', from = 'lg', by = 'window', density, className }) {
    const columns = (by === 'room' ? COLUMNS_ROOM_LAYOUT : COLUMNS_LAYOUT)[layout][from];
    const grid = _jsx("div", { className: cn(COLUMNS_GRID[density === 'compact' ? 'compact' : 'page'], columns, className), children: children });
    return by === 'room' ? _jsx("div", { className: COLUMNS_ROOM, children: grid }) : grid;
}
