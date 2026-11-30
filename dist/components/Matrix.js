import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { PRESSABLE, TABLE_FRAME } from '../lib/recipes.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { cn } from '../lib/utils.js';
import { useLinkComponent } from './link-context.js';
import { useFormat, useMessages } from './locale-context.js';
/** The strongest a tint gets, as a share of its colour over the surface: text holds 4.5:1 on it in both themes. */
const STRONGEST = 40;
/** The same for the one tone of an unsigned scale, which is the text's own colour. */
const STRONGEST_PLAIN = 12;
// Its tint is a custom property of its own, which its ground reads: none, and the ground is clear.
const CELL = 'block min-w-20 rounded-lg bg-(--matrix-tint) px-2 py-1.5 text-right tabular-nums ring-1 ring-inset ring-border/50';
const MARKED = 'ring-2 ring-foreground/60';
/**
 * Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two
 * settings, a comparison of things by periods. Colour is never alone: the figure is always written, and the cell set
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. It scrolls sideways
 * in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of a
 * week), an ActivityHeatmap.
 */
export function Matrix({ rows, columns, value, format, scale = 'signed', corner, marked, onCellPress, cellHref, pending = false, className, ...named }) {
    const words = useMessages().chart;
    const { formatNumber } = useFormat();
    const Link = useLinkComponent();
    const frame = useRef(null);
    const region = useScrollRegion(frame, { label: named['aria-label'], labelledBy: named['aria-labelledby'] });
    const write = format ?? ((figure) => formatNumber(figure, Number.isInteger(figure) ? 0 : 2));
    // The figures' reach: what the strongest tint stands for.
    const figures = rows.flatMap((row) => columns.map((column) => value(row.id, column.id))).filter((figure) => typeof figure === 'number');
    const most = Math.max(0, ...figures.map((figure) => Math.abs(figure)));
    const least = figures.length ? Math.min(...figures) : 0;
    const span = (figures.length ? Math.max(...figures) : 0) - least;
    const tint = (figure) => {
        if (scale === 'unsigned') {
            const share = span > 0 ? Math.round(((figure - least) / span) * STRONGEST_PLAIN) : 0;
            return share > 0 ? `color-mix(in oklab, var(--foreground) ${share}%, transparent)` : undefined;
        }
        const share = most > 0 ? Math.round((Math.abs(figure) / most) * STRONGEST) : 0;
        if (share === 0)
            return undefined;
        return `color-mix(in oklab, var(${figure > 0 ? '--chart-positive' : '--chart-negative'}) ${share}%, transparent)`;
    };
    return (_jsx("div", { ref: frame, ...region, className: cn(TABLE_FRAME, className), children: _jsxs("table", { className: "border-separate border-spacing-1 text-sm", ...named, children: [_jsx("thead", { children: _jsxs("tr", { className: "text-xs text-muted-foreground", children: [_jsx("th", { scope: "col", className: "px-2 pb-1 text-left font-medium", children: corner }), columns.map((column) => (_jsx("th", { scope: "col", className: "px-2 pb-1 text-right font-medium", children: column.label }, column.id)))] }) }), _jsx("tbody", { children: rows.map((row) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", className: "px-2 text-left text-xs font-medium whitespace-nowrap text-muted-foreground", children: row.label }), columns.map((column) => {
                                const figure = value(row.id, column.id);
                                const isMarked = marked?.row === row.id && marked.column === column.id;
                                if (typeof figure !== 'number') {
                                    return (_jsx("td", { children: _jsxs("span", { className: cn(CELL, 'text-muted-foreground'), children: [_jsx("span", { "aria-hidden": true, children: "\u2013" }), _jsx("span", { className: "sr-only", children: words.noData })] }) }, column.id));
                                }
                                const written = write(figure);
                                const shade = tint(figure);
                                const look = { className: cn(CELL, isMarked && MARKED), style: shade ? { '--matrix-tint': shade } : undefined };
                                // A cell that acts or leads is named by where it stands and what it holds; what it shows comes first.
                                const name = words.matrixCell({ row: row.label, column: column.label, value: isMarked ? `${written}, ${marked.label}` : written });
                                const href = cellHref?.(row.id, column.id);
                                return (_jsx("td", { children: href !== undefined ? (_jsx(Link, { href: href, "aria-label": name, ...look, className: cn(look.className, 'cursor-pointer hover:ring-border-hover'), children: written })) : onCellPress ? (_jsx("button", { type: "button", disabled: pending, "aria-label": name, onClick: () => onCellPress(row.id, column.id), ...look, className: cn(look.className, 'w-full hover:ring-border-hover', PRESSABLE), children: written })) : (_jsxs("span", { ...look, children: [written, isMarked && _jsxs("span", { className: "sr-only", children: [", ", marked.label] })] })) }, column.id));
                            })] }, row.id))) })] }) }));
}
