import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from 'react';
import { useChartFormat } from '../lib/chart-primitives.js';
import { cn } from '../lib/utils.js';
import { MovesContext, StaleContext, useMoves, useStale } from './freshness-context.js';
import { KpiChange } from './KpiChange.js';
import { useMessages } from './locale-context.js';
import { meterSegments, partShare } from './meter-parts.js';
import { METER_FILL, METER_TRACK } from './meter-tones.js';
import { MovingFigure } from './MovingFigure.js';
import { DrawnFigureContext, useSinceSeen } from './since-seen.js';
import { UnderFigure } from './UnderFigure.js';
import { FADES_IN, KPI_GRID, KPI_GRID_COLUMNS, SECTION_FRAME } from '../lib/recipes.js';
import { useChanged } from '../lib/changed.js';
// Under the content (the tile isolates it): 5 %, its text still at 4.5:1 on every surface of every look.
const TONE_TINT = { warning: 'bg-warning/5', danger: 'bg-negative/5' };
const TONE_BORDER = { warning: 'border-warning/40', danger: 'border-negative/40' };
const TONE_TEXT = { warning: 'text-warning', danger: 'text-negative' };
export function KpiTile({ label, value, hint, change, goodWhen, changeFormat, lead = false, animate, stale: givenStale, tone, toneLabel, children, className, }) {
    const words = useMessages().status;
    const { stale, says } = useStale(givenStale);
    const moves = useMoves(animate);
    const toned = useChanged(tone);
    const { moved, drawn, point } = useSinceSeen();
    const lined = change !== undefined || Boolean(hint);
    const tile = (_jsxs("div", { onPointerEnter: () => point(true), onPointerLeave: () => point(false), className: cn(SECTION_FRAME, 'transition-[border-color] duration-300 ease-soft relative isolate flex min-h-[7.5rem] min-w-0 flex-col p-4 sm:p-5 glass-tile glass-edge', lead && 'col-span-2 sm:flex-row sm:items-end sm:gap-6', 
        // A tile that needs attention has no glow under glass: its tint and the glow together took its text under 4.5:1.
        tone && cn(TONE_BORDER[tone], '[--glass-tile-glow:transparent]'), className), children: [_jsx("div", { "aria-hidden": true, className: cn('pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-colors duration-300 ease-soft', tone && TONE_TINT[tone]) }), _jsxs("div", { className: cn('min-w-0', lead && 'sm:flex-1'), children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-x-2 gap-y-1", children: [_jsx("p", { className: "min-w-0 text-xs text-muted-foreground", children: label }), tone && (_jsxs("p", { className: cn('inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', toned && FADES_IN, TONE_TEXT[tone]), children: [_jsx("span", { "aria-hidden": true, className: "size-1.5 rounded-full bg-current" }), toneLabel] }))] }), _jsxs("p", { className: cn('mt-2 text-xl font-semibold tracking-tight transition-colors duration-300 sm:text-2xl', lead && 'sm:text-3xl', stale && 'text-muted-foreground'), children: [_jsx(DrawnFigureContext, { value: drawn, children: _jsx(MovingFigure, { children: value }) }), says && _jsxs("span", { className: "sr-only", children: [" (", words.stale, ")"] })] }), lined && (_jsx("p", { className: "relative mt-1 text-xs text-muted-foreground", children: _jsx(UnderFigure, { moved: moved, goodWhen: change !== undefined && (goodWhen ?? 'up'), className: change === undefined ? 'block' : 'flex flex-wrap items-center gap-x-2 gap-y-0.5', children: change === undefined ? (hint) : (_jsxs(_Fragment, { children: [_jsx(KpiChange, { change: change, goodWhen: goodWhen, format: changeFormat, className: cn(stale && 'text-muted-foreground') }), hint && _jsx("span", { children: hint })] })) }) })), !lined && !children && (_jsx("div", { className: "relative", children: _jsx(UnderFigure, { moved: moved }) }))] }), children && _jsx("div", { className: cn('mt-auto pt-3', lead && 'sm:mt-0 sm:min-w-0 sm:flex-1 sm:pt-0'), children: children })] }));
    // It says once that it is stale, of the figures in it too (a SignedValue as its value).
    return (_jsx(StaleContext, { value: stale && 'said', children: _jsx(MovesContext, { value: moves, children: tile }) }));
}
/**
 * The bar of a meter, its fill or its parts: Meter's, and ContextMeter's, which sets a part apart. Not one of the
 * package's exports.
 */
export function MeterBar({ ratio, tone, label, labelledBy, parts, coloured, active = null, onHover, className }) {
    const words = useMessages().chart;
    const { percent } = useChartFormat();
    const clamped = Math.min(Math.max(Number.isFinite(ratio) ? ratio : 0, 0), 1);
    const segments = parts && parts.length > 0 ? meterSegments(parts, coloured) : null;
    const shares = parts?.reduce((sum, part) => sum + partShare(part), 0) ?? 0;
    // Each part said with its share of the whole, the fill shared between them as the bar draws it.
    const valueText = segments && parts
        ? words.meterParts({
            share: percent(clamped * 100),
            parts: parts.map((part) => ({ label: part.label, share: percent(shares > 0 ? (clamped * partShare(part) * 100) / shares : 0) })),
        })
        : undefined;
    return (_jsx("div", { role: "meter", "aria-label": labelledBy ? undefined : label, "aria-labelledby": labelledBy, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(clamped * 100), "aria-valuetext": valueText, className: cn('h-1.5 w-full overflow-hidden rounded-full transition-colors duration-300 ease-soft', METER_TRACK[tone], className), children: segments ? (_jsx("div", { className: "flex h-full gap-0.5 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-soft", style: { width: `${clamped * 100}%` }, children: segments.map((segment) => (_jsx("div", { className: cn('h-full min-w-0.5 rounded-full transition-opacity duration-150 ease-soft', 'motion-safe:transition-[flex-grow,opacity] motion-safe:duration-300', active && active.length > 0 && !segment.parts.some((part) => active.includes(part)) && 'opacity-35'), style: { flexGrow: segment.weight, flexBasis: 0, backgroundColor: segment.colour }, onPointerEnter: onHover && ((event) => event.pointerType === 'mouse' && onHover(segment.parts)), onPointerLeave: onHover && ((event) => event.pointerType === 'mouse' && onHover(null)) }, segment.parts.join('-')))) })) : (_jsx("div", { className: cn('h-full rounded-full transition-colors duration-300 ease-soft motion-safe:transition-[width,background-color]', METER_FILL[tone]), style: { width: `${clamped * 100}%` } })) }));
}
/** A single ratio against a limit; or what fills it, part by part (a window's prompt, tools and conversation). */
export function Meter({ ratio, tone = 'neutral', label, scale, parts }) {
    return (_jsxs("div", { children: [_jsx(MeterBar, { ratio: ratio, tone: tone, label: label, parts: parts }), scale && (_jsxs("div", { "aria-hidden": true, className: "mt-1 flex justify-between text-xs tabular-nums text-muted-foreground", children: [_jsx("span", { children: scale[0] }), _jsx("span", { children: scale[1] })] }))] }));
}
/**
 * Tiles side by side: two on a phone, four (or the columns asked) from a wide screen (1280 px) up. A lead
 * tile takes two of them, a whole row on a phone. Under glass, each of four tiles in a row has its glow
 * from another corner (glass.css).
 */
export function KpiGrid({ columns = 4, period, className, children }) {
    const periodId = useId();
    const grid = (_jsx("div", { role: period ? 'group' : undefined, "aria-describedby": period ? periodId : undefined, className: cn(KPI_GRID, KPI_GRID_COLUMNS[columns], className), children: children }));
    if (!period)
        return grid;
    return (_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx("p", { id: periodId, className: "text-xs text-muted-foreground", children: period }), grid] }));
}
