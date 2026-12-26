import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// What a model's context window holds: how much of it is used, and by what (its instructions, its tools, the
// conversation). The parts fill one meter and are listed under it, one stop of the keyboard; the headline says the
// whole, or the part read: under the pointer, reached by the arrows, or kept there (pressed). It is as tall whatever it
// says: were it taller for one part, the rows would move away from under the pointer that reads them.
import { useId, useRef, useState } from 'react';
import { MUTED_COLOUR } from '../lib/chart-colours.js';
import { Dot, useChartFormat } from '../lib/chart-primitives.js';
import { TONE_TEXT } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { MeterBar } from './KpiTile.js';
import { useMessages } from './locale-context.js';
import { partColour } from './meter-parts.js';
import { AnimatedNumber } from './ui/animated-number.js';
import { Badge } from './ui/badge.js';
// The part of what is used that no part given accounts for: a key no application's part has.
const REST = '\u0000rest';
const finite = (value) => (value !== undefined && Number.isFinite(value) ? value : 0);
// The headline's second line: the whole's and a part's in one place, the one not read keeping its room.
const SAID = 'col-start-1 row-start-1 flex min-h-6 flex-wrap items-center gap-x-1.5';
/** How full a model's context window is, and with what, part by part. */
export function ContextMeter({ total, used, parts = [], model, label, thresholds, action, formatValue, children, className, }) {
    const words = useMessages();
    const { tick, percent } = useChartFormat();
    const format = formatValue ?? tick;
    const labelId = useId();
    const modelId = useId();
    const given = parts.map((part, index) => ({ key: part.key ?? part.label, label: part.label, value: Math.max(0, finite(part.value)), index }));
    const sum = given.reduce((all, part) => all + part.value, 0);
    const whole = used === undefined ? sum : Math.max(0, finite(used));
    const left = whole - sum;
    // What the parts leave of what is used is said too, so that the bar holds nothing the list does not name.
    const rows = given.length > 0 && left > Math.max(whole, 1) * 1e-9
        ? [...given, { key: REST, label: words.chart.otherSegment, value: left, index: given.length }]
        : given;
    // What the parts leave is the rest, grey as the parts after the fourth: never a colour of a part of its own.
    const coloured = Math.min(4, given.length);
    const colourOf = (row) => partColour(row.index, coloured);
    const capacity = Math.max(0, finite(total));
    const shareOf = (value) => (capacity > 0 ? value / capacity : 0);
    const share = shareOf(whole);
    const warning = thresholds?.warning ?? 0.75;
    const danger = thresholds?.danger ?? 0.9;
    const state = share >= 1 ? 'full' : share >= danger ? 'nearly' : share >= warning ? 'filling' : null;
    const tone = state === 'filling' ? 'warning' : state ? 'danger' : 'neutral';
    const stateWord = state === 'full' ? words.ai.contextFull : state === 'nearly' ? words.ai.contextNearlyFull : state ? words.ai.contextFilling : null;
    // A part is read under the pointer (a row, or a segment of the bar), else reached by the arrows, else pressed. The
    // focus arriving on the parts reads none (a popover gives it to the first as it opens): the whole stays in sight.
    const [pressed, setPressed] = useState(null);
    const [hovered, setHovered] = useState(null);
    const [reached, setReached] = useState(null);
    const [stop, setStop] = useState(null);
    const buttons = useRef(new Map());
    const known = (key) => (key !== null && rows.some((row) => row.key === key) ? key : null);
    const pressedKey = known(pressed);
    const read = hovered?.filter((key) => known(key) !== null) ?? [];
    const readKeys = read.length > 0 ? read : known(reached) ? [reached] : pressedKey ? [pressedKey] : [];
    const readRows = rows.filter((row) => readKeys.includes(row.key));
    const reading = readRows.length > 0;
    const stopKey = known(stop) ?? pressedKey ?? rows[0]?.key;
    const shown = reading ? readRows.reduce((all, row) => all + row.value, 0) : whole;
    const readColour = readRows.length === 1 ? colourOf(readRows[0]) : MUTED_COLOUR;
    const readLabel = readRows.length === 1 ? readRows[0].label : words.chart.otherSegment;
    const free = Math.max(0, capacity - whole);
    const moveTo = (key) => {
        // Focused first: the row left loses it, and lets go of what it read, before this one is read.
        buttons.current.get(key)?.focus();
        setStop(key);
        setReached(key);
    };
    const onKeyDown = (event) => {
        const at = Math.max(0, rows.findIndex((row) => row.key === stopKey));
        const next = event.key === 'ArrowDown'
            ? Math.min(at + 1, rows.length - 1)
            : event.key === 'ArrowUp'
                ? Math.max(at - 1, 0)
                : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                        ? rows.length - 1
                        : null;
        if (next !== null) {
            event.preventDefault();
            moveTo(rows[next].key);
            return;
        }
        // Escape lets the part pressed go; with none, it is left to what holds the meter (a popover closes).
        if (event.key === 'Escape' && pressedKey !== null) {
            event.preventDefault();
            event.stopPropagation();
            setPressed(null);
        }
    };
    return (_jsxs("div", { className: cn('flex flex-col gap-3', className), children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("span", { id: labelId, className: "text-sm text-muted-foreground", children: label ?? words.ai.contextWindow }), model && (_jsx(Badge, { id: modelId, variant: "outline", children: model }))] }), _jsxs("p", { className: "mt-1 flex items-baseline gap-x-1.5", children: [_jsx(AnimatedNumber, { value: shown, text: format(shown), className: "shrink-0 text-2xl font-semibold text-foreground" }), ' ', reading ? (_jsxs("span", { className: "flex min-w-0 items-baseline gap-x-1.5 text-sm text-foreground", children: [_jsx("span", { className: "flex self-center", children: _jsx(Dot, { color: readColour }) }), _jsx("span", { className: "truncate", children: readLabel })] })) : (_jsx("span", { className: "truncate text-sm text-muted-foreground", children: words.ai.contextOf(format(capacity)) }))] }), _jsxs("div", { className: "mt-0.5 grid grid-cols-1 text-sm", children: [_jsxs("p", { "aria-hidden": reading || undefined, className: cn(SAID, reading && 'invisible'), children: [_jsx("span", { className: cn('tabular-nums', state ? TONE_TEXT[tone === 'warning' ? 'warning' : 'negative'] : 'text-foreground'), children: percent(share * 100) }), ' ', stateWord && (_jsx(Badge, { tone: tone === 'warning' ? 'warning' : 'danger', dot: true, children: stateWord })), ' ', free > 0 && _jsxs("span", { className: "text-muted-foreground", children: ["\u00B7 ", words.ai.contextFree({ count: free, text: format(free) })] })] }), rows.length > 0 && (_jsxs("p", { "aria-hidden": !reading || undefined, className: cn(SAID, 'tabular-nums', !reading && 'invisible'), children: [_jsx("span", { className: "text-foreground", children: percent(shareOf(shown) * 100) }), ' ', _jsxs("span", { className: "text-muted-foreground", children: ["\u00B7 ", words.ai.contextShareOfUsed(percent(whole > 0 ? (shown / whole) * 100 : 0))] })] }))] })] }), action && _jsx("div", { className: "shrink-0", children: action })] }), _jsx(MeterBar, { ratio: share, tone: tone, labelledBy: model ? `${labelId} ${modelId}` : labelId, parts: rows.map((row) => ({ label: row.label, ratio: shareOf(row.value) })), coloured: coloured, active: readRows.map((row) => row.index), onHover: (indices) => setHovered(indices && indices.map((index) => rows[index].key)), className: "h-2" }), rows.length > 0 && (_jsx("div", { role: "toolbar", "aria-orientation": "vertical", "aria-label": words.ai.contextParts, onKeyDown: onKeyDown, className: "-mx-2 flex flex-col", children: rows.map((row) => {
                    const isPressed = row.key === pressedKey;
                    return (_jsxs("button", { ref: (node) => {
                            if (node)
                                buttons.current.set(row.key, node);
                            else
                                buttons.current.delete(row.key);
                        }, type: "button", tabIndex: row.key === stopKey ? 0 : -1, "aria-pressed": isPressed, onClick: () => setPressed(isPressed ? null : row.key), onFocus: () => setStop(row.key), onBlur: () => setReached(null), onPointerEnter: (event) => event.pointerType === 'mouse' && setHovered([row.key]), onPointerLeave: (event) => event.pointerType === 'mouse' && setHovered(null), className: cn('flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors [-webkit-tap-highlight-color:transparent] [@media(hover:hover)]:hover:bg-surface-hover', isPressed && 'bg-surface-hover'), children: [_jsx("span", { className: "flex h-5 items-center", children: _jsx(Dot, { color: colourOf(row) }) }), ' ', _jsx("span", { "data-label": row.label, className: "grid min-w-0 flex-1 wrap-anywhere after:invisible after:col-start-1 after:row-start-1 after:font-medium after:content-[attr(data-label)]", children: _jsx("span", { className: cn('col-start-1 row-start-1', isPressed ? 'font-medium text-foreground' : 'text-text-secondary'), children: row.label }) }), ' ', _jsx("span", { className: "tabular-nums text-foreground", children: format(row.value) }), ' ', _jsx("span", { className: "w-11 text-right text-xs/5 tabular-nums text-muted-foreground", children: percent(shareOf(row.value) * 100) })] }, row.key));
                }) })), children && _jsx("div", { className: "text-sm text-muted-foreground", children: children })] }));
}
