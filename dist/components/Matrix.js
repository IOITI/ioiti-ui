import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef } from 'react';
import { PRESSABLE, TABLE_FRAME } from '../lib/recipes.js';
import { useFadingEdges } from '../lib/fading-edges.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { onlyOne, useSentMark } from '../lib/sent-mark.js';
import { cn } from '../lib/utils.js';
import { Hint } from './Hint.js';
import { useLinkComponent } from './link-context.js';
import { useFormat, useMessages } from './locale-context.js';
/** The strongest a tint gets, as a share of its colour over the surface: text holds 4.5:1 on it in both themes. */
const STRONGEST = 40;
/** The same for the one tone of an unsigned scale, which is the text's own colour. */
const STRONGEST_PLAIN = 12;
// Its tint is a custom property of its own, which its ground reads: none, and the ground is clear.
// A cell never breaks its figure nor its second line: a column is as wide as its widest cell, and the frame scrolls.
// New figures fade its tint from one strength, or one sign, to the next.
const CELL = 'block min-w-20 rounded-lg bg-(--matrix-tint) px-2 py-1.5 text-right whitespace-nowrap tabular-nums ring-1 ring-inset ring-border/50 transition-colors duration-300 ease-soft';
const MARKED = 'ring-2 ring-foreground/60';
// A bar along its foot, as a chosen tab has: told at a glance from the ring of a cell set apart, and drawn with it.
// An image over the tint, which is the ground's colour: the two are kept.
const SELECTED = 'bg-[linear-gradient(to_top,var(--foreground)_3px,transparent_3px)]';
// Another cell chosen, or set apart: its bar, its ring, goes there.
const BAR = { className: cn('rounded-lg', SELECTED), bare: { 'background-image': 'none' } };
const RING = { className: cn('rounded-lg ring-inset', MARKED), bare: { '--tw-ring-color': 'transparent' } };
/**
 * Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two
 * settings, a comparison of things by periods. Colour is never alone: the figure is always written, and the cell set
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. A cell may have a second
 * line (what its figure rests on) and a hint, and one that rests on too little is written without a tint. It scrolls
 * sideways in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of
 * a week), an ActivityHeatmap.
 */
export function Matrix({ rows, columns, value, format, scale = 'signed', corner, detail, isCellMuted, marked, selected, cellHint, onCellPress, cellHref, pending = false, className, ...named }) {
    const words = useMessages().chart;
    const { formatNumber } = useFormat();
    const Link = useLinkComponent();
    const frame = useRef(null);
    const region = useScrollRegion(frame, { label: named['aria-label'], labelledBy: named['aria-labelledby'] });
    useFadingEdges(frame, { firstStays: true });
    useSentMark(() => onlyOne(frame.current, '[data-cell~="chosen"]'), BAR);
    useSentMark(() => onlyOne(frame.current, '[data-cell~="marked"]'), RING);
    const write = format ?? ((figure) => formatNumber(figure, Number.isInteger(figure) ? 0 : 2));
    const marks = marked === undefined ? [] : 'row' in marked ? [marked] : marked;
    // The figures' reach: what the strongest tint stands for. A muted cell's figure is not one of them.
    const figures = rows
        .flatMap((row) => columns.map((column) => (isCellMuted?.(row.id, column.id) ? null : value(row.id, column.id))))
        .filter((figure) => typeof figure === 'number');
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
    return (_jsx("div", { ref: frame, ...region, className: cn(TABLE_FRAME, className), children: _jsxs("table", { className: "border-separate border-spacing-1 text-sm", ...named, children: [_jsx("thead", { children: _jsxs("tr", { className: "text-xs text-muted-foreground", children: [_jsx("th", { scope: "col", className: "px-2 pb-1 text-left font-medium", children: corner }), columns.map((column) => (_jsx("th", { scope: "col", className: "px-2 pb-1 text-right font-medium", children: column.header ?? column.label }, column.id)))] }) }), _jsx("tbody", { children: rows.map((row) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", className: "px-2 text-left text-xs font-medium whitespace-nowrap text-muted-foreground", children: row.header ?? row.label }), columns.map((column) => {
                                const figure = value(row.id, column.id);
                                const mark = marks.find((one) => one.row === row.id && one.column === column.id);
                                const isSelected = selected?.row === row.id && selected.column === column.id;
                                const second = detail?.(row.id, column.id);
                                const hint = cellHint?.(row.id, column.id);
                                // A hint is reached by the keyboard too: a cell that takes no focus of its own gets a stop for it.
                                const hinted = (cell, focusable) => hint === undefined || hint === null || hint === false || hint === '' ? (cell) : (_jsx(Hint, { content: hint, wrap: !focusable, className: "flex w-full", children: cell }));
                                const under = second ? _jsx("span", { className: "block text-xs font-normal text-muted-foreground", children: second }) : null;
                                if (typeof figure !== 'number') {
                                    return (_jsx("td", { children: hinted(_jsxs("span", { className: cn(CELL, 'w-full text-muted-foreground'), children: [_jsx("span", { "aria-hidden": true, children: "\u2013" }), _jsx("span", { className: "sr-only", children: words.noData }), under] }), false) }, column.id));
                                }
                                const written = write(figure);
                                const muted = isCellMuted?.(row.id, column.id) ?? false;
                                const shade = muted ? undefined : tint(figure);
                                const look = {
                                    'data-cell': cn(isSelected && 'chosen', mark && 'marked') || undefined,
                                    className: cn(CELL, muted && 'text-muted-foreground', mark && MARKED, isSelected && SELECTED),
                                    style: shade ? { '--matrix-tint': shade } : undefined,
                                };
                                // A cell that acts or leads is named by where it stands and what it holds; what it shows comes first.
                                const said = [written, mark?.label, second].filter(Boolean).join(', ');
                                const name = words.matrixCell({ row: row.label, column: column.label, value: said });
                                const body = under ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "block", children: written }), under] })) : (written);
                                const href = cellHref?.(row.id, column.id);
                                return (_jsx("td", { children: href !== undefined
                                        ? hinted(_jsx(Link, { href: href, "aria-label": name, "aria-current": isSelected ? 'true' : undefined, ...look, className: cn(look.className, 'w-full cursor-pointer hover:ring-border-hover'), children: body }), true)
                                        : onCellPress
                                            ? hinted(_jsx("button", { type: "button", disabled: pending, "aria-label": name, "aria-pressed": selected === undefined ? undefined : isSelected, onClick: () => onCellPress(row.id, column.id), ...look, className: cn(look.className, 'w-full hover:ring-border-hover', PRESSABLE), children: body }), true)
                                            : hinted(_jsxs("span", { ...look, "aria-current": isSelected ? 'true' : undefined, className: cn(look.className, 'w-full'), children: [body, mark && _jsxs("span", { className: "sr-only", children: [", ", mark.label] })] }), false) }, column.id));
                            })] }, row.id))) })] }) }));
}
