import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useRef } from 'react';
import { useFadingEdges } from '../lib/fading-edges.js';
import { TABLE_DENSITY, TABLE_FRAME, TABLE_HEAD_STAYS } from '../lib/recipes.js';
import { useForwardedRef } from '../lib/refs.js';
import { useRoomyHeight } from '../lib/room-to-spare.js';
import { momentText } from '../lib/row-moment.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { cn } from '../lib/utils.js';
import { LiveRow, LiveRows } from './live-rows.js';
import { useMessages } from './locale-context.js';
const DensityContext = createContext('regular');
const PartContext = createContext('body');
/** Whether the frame is capped: its headings then stay in sight. */
const CappedContext = createContext(false);
/**
 * A plain table of records or figures, as the pages write them: it scrolls sideways inside its own
 * frame when the screen is narrower than it (give it a `min-w-[40rem]` then), its first column, which
 * names its rows, in sight meanwhile where it takes no more than three fifths of the frame. The frame holds all it
 * scrolls, the text of its cells for screen readers too (`sr-only`, placed absolutely): out of a frame
 * that is not positioned, that text stood beyond the page, which then scrolled sideways onto nothing.
 * While it scrolls and its cells hold no control, the frame is a stop of the keyboard, a region named
 * as the table is ("Table" in the provider's language, where it has no name).
 */
export function Table({ density = 'regular', wrapperClassName, maxHeight: ownMaxHeight, className, children, ...props }) {
    const frame = useRef(null);
    const maxHeight = useRoomyHeight(ownMaxHeight);
    const unnamed = useMessages().table.region;
    const region = useScrollRegion(frame, { label: props['aria-label'] ?? unnamed, labelledBy: props['aria-labelledby'] });
    useFadingEdges(frame, { firstStays: true });
    return (_jsx("div", { ref: frame, ...region, "data-table-frame": cn(density !== 'dense' && 'flush', maxHeight !== undefined && 'capped'), className: cn(TABLE_FRAME, maxHeight !== undefined && 'overflow-y-auto', wrapperClassName), style: maxHeight === undefined ? undefined : { maxHeight }, children: _jsx("table", { className: cn(TABLE_DENSITY[density].table, className), ...props, children: _jsx(DensityContext.Provider, { value: density, children: _jsx(CappedContext.Provider, { value: maxHeight !== undefined, children: children }) }) }) }));
}
export function TableHead({ className, children, ...props }) {
    const density = useContext(DensityContext);
    return (_jsx("thead", { className: cn(TABLE_DENSITY[density].head, className), ...props, children: _jsx(PartContext.Provider, { value: "head", children: children }) }));
}
export function TableBody({ live = false, removal, ref, className, children, ...props }) {
    const density = useContext(DensityContext);
    const [body, setBody] = useForwardedRef(ref);
    return (_jsx("tbody", { ref: setBody, "data-live": live || removal ? '' : undefined, className: cn(TABLE_DENSITY[density].body, className), ...props, children: _jsx(PartContext.Provider, { value: "body", children: _jsx(LiveRows, { list: body, live: live, removal: removal, children: children }) }) }));
}
/** What a table's columns come to: its totals, under a full line and in a weight that sets them apart from its rows. */
export function TableFoot({ className, children, ...props }) {
    const density = useContext(DensityContext);
    return (_jsx("tfoot", { className: cn(TABLE_DENSITY[density].foot, className), ...props, children: _jsx(PartContext.Provider, { value: "foot", children: children }) }));
}
export function TableRow({ moment, className, ...props }) {
    const density = useContext(DensityContext);
    const part = useContext(PartContext);
    const recipe = TABLE_DENSITY[density];
    // A row of the foot is set apart by the foot's own line, not by a row's.
    return (_jsx(LiveRow, { children: _jsx("tr", { "data-moment": momentText(moment), className: cn(part === 'head' ? recipe.headRow : part === 'body' ? recipe.row : '', className), ...props }) }));
}
/** A column's heading in the head; a row's own heading (its first cell) in the body. */
export function TableHeaderCell({ numeric = false, className, scope, ...props }) {
    const recipe = TABLE_DENSITY[useContext(DensityContext)];
    const part = useContext(PartContext);
    const stays = useContext(CappedContext) && part === 'head';
    return (_jsx("th", { scope: scope ?? (part === 'head' ? 'col' : 'row'), className: cn(recipe.headerCell, numeric ? recipe.headerCellNumeric : recipe.headerCellPlain, stays && TABLE_HEAD_STAYS, className), ...props }));
}
export function TableCell({ numeric = false, className, ...props }) {
    const recipe = TABLE_DENSITY[useContext(DensityContext)];
    return (_jsx("td", { className: cn(recipe.cell, numeric && recipe.cellNumeric, className), ...props }));
}
