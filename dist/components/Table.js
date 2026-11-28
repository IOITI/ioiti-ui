import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useRef } from 'react';
import { TABLE_DENSITY, TABLE_FRAME } from '../lib/recipes.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
const DensityContext = createContext('regular');
const PartContext = createContext('body');
/**
 * A plain table of records or figures, as the pages write them: it scrolls sideways inside its own
 * frame when the screen is narrower than it (give it a `min-w-[40rem]` then). The frame holds all it
 * scrolls, the text of its cells for screen readers too (`sr-only`, placed absolutely): out of a frame
 * that is not positioned, that text stood beyond the page, which then scrolled sideways onto nothing.
 * While it scrolls and its cells hold no control, the frame is a stop of the keyboard, a region named
 * as the table is ("Table" in the provider's language, where it has no name).
 */
export function Table({ density = 'regular', wrapperClassName, className, children, ...props }) {
    const frame = useRef(null);
    const unnamed = useMessages().table.region;
    const region = useScrollRegion(frame, { label: props['aria-label'] ?? unnamed, labelledBy: props['aria-labelledby'] });
    return (_jsx("div", { ref: frame, ...region, className: cn(TABLE_FRAME, wrapperClassName), children: _jsx("table", { className: cn(TABLE_DENSITY[density].table, className), ...props, children: _jsx(DensityContext.Provider, { value: density, children: children }) }) }));
}
export function TableHead({ className, children, ...props }) {
    const density = useContext(DensityContext);
    return (_jsx("thead", { className: cn(TABLE_DENSITY[density].head, className), ...props, children: _jsx(PartContext.Provider, { value: "head", children: children }) }));
}
export function TableBody({ className, children, ...props }) {
    const density = useContext(DensityContext);
    return (_jsx("tbody", { className: cn(TABLE_DENSITY[density].body, className), ...props, children: _jsx(PartContext.Provider, { value: "body", children: children }) }));
}
export function TableRow({ className, ...props }) {
    const density = useContext(DensityContext);
    const part = useContext(PartContext);
    const recipe = TABLE_DENSITY[density];
    return _jsx("tr", { className: cn(part === 'head' ? recipe.headRow : recipe.row, className), ...props });
}
/** A column's heading in the head; a row's own heading (its first cell) in the body. */
export function TableHeaderCell({ numeric = false, className, scope, ...props }) {
    const recipe = TABLE_DENSITY[useContext(DensityContext)];
    const part = useContext(PartContext);
    return (_jsx("th", { scope: scope ?? (part === 'head' ? 'col' : 'row'), className: cn(recipe.headerCell, numeric ? recipe.headerCellNumeric : recipe.headerCellPlain, className), ...props }));
}
export function TableCell({ numeric = false, className, ...props }) {
    const recipe = TABLE_DENSITY[useContext(DensityContext)];
    return (_jsx("td", { className: cn(recipe.cell, numeric && recipe.cellNumeric, className), ...props }));
}
