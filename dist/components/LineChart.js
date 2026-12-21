import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { motion, useReducedMotionConfig } from 'framer-motion';
import { useCallback, useId, useRef, useState } from 'react';
import { GRID_COLOUR, AXIS_COLOUR, seriesColours } from '../lib/chart-colours.js';
import { detailsText } from '../lib/chart-details.js';
import { Tooltip, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js';
import { formatTimeTick, niceDomain, timeTicks } from '../lib/chart-scale.js';
import { monotonePath } from '../lib/dashboard-chart-utils.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { devWarn } from '../lib/dev.js';
import { cn } from '../lib/utils.js';
import { ChartLegend } from './ChartLegend.js';
import { useLocale, useMessages } from './locale-context.js';
import { METER_COLOUR } from './meter-tones.js';
const toTime = (t) => (typeof t === 'number' ? t : new Date(t).getTime());
const valueOf = (point, key) => {
    const value = point[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};
/** The line's points, split where a value is missing: a gap is not a line through nothing. */
function segments(points) {
    const out = [];
    let current = [];
    for (const point of points) {
        if (point)
            current.push([point[0], point[1]]);
        else if (current.length) {
            out.push(current);
            current = [];
        }
    }
    if (current.length)
        out.push(current);
    return out;
}
/**
 * A path of `monotonePath` drawn back from its end: the lower edge of a band of a stack, the very curve of the upper edge
 * of the band under it, so that no hair of the page shows between them.
 */
function backwards(d) {
    const steps = (d.match(/[MC][^MC]*/g) ?? []).map((step) => step.slice(1).trim().split(/\s+/).map(Number));
    const end = (step) => step.slice(-2);
    const [x, y] = end(steps[steps.length - 1]);
    let back = `L${x} ${y}`;
    for (let index = steps.length - 1; index > 0; index--) {
        const [c1x, c1y, c2x, c2y] = steps[index];
        const [px, py] = end(steps[index - 1]);
        back += `C${c2x} ${c2y} ${c1x} ${c1y} ${px} ${py}`;
    }
    return back;
}
/** The index of the point nearest a moment, in data sorted by time. */
function nearest(times, t) {
    let low = 0;
    let high = times.length - 1;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (times[middle] < t)
            low = middle + 1;
        else
            high = middle;
    }
    return low > 0 && t - times[low - 1] < times[low] - t ? low - 1 : low;
}
/**
 * Values over time, up to four series compared, in the design's colours: a balance, runs side by side, a
 * delay against its limit; or stacked, the parts of a total. Its points are read by pointer or keyboard, and given
 * to screen readers as a table. For a value as it arrives, `LiveLineChart`; for categories, `BarChart`.
 */
export function LineChart({ data, series, area = false, stacked = false, references = [], markers = [], zero = false, height = 240, timeZone = 'UTC', formatValue: givenFormatValue, formatTick: givenFormatTick, formatTime, details, connectGaps = false, showLegend = true, animated = true, 'aria-label': name, className, }) {
    const reduce = useReducedMotionConfig();
    const draw = animated && !reduce;
    const gradient = useId();
    // Its numbers, moments and words in the interface's locale and language, where the application gives none of its own.
    const chartFormat = useChartFormat();
    const formatValue = givenFormatValue ?? chartFormat.format;
    const formatTick = givenFormatTick ?? chartFormat.tick;
    const { locale, hourCycle } = useLocale();
    const words = useMessages().chart;
    const [rootRef, width] = useElementWidth(640);
    const wrapRef = useRef(null);
    const [hidden, setHidden] = useState([]);
    const [active, setActive] = useState(null);
    useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), []));
    const colours = seriesColours(series.map((each) => each.color));
    const visible = series.map((each, index) => ({ ...each, color: colours[index] })).filter((each) => !hidden.includes(each.key));
    const times = data.map((point) => toTime(point.t));
    const n = data.length;
    if (n === 0)
        return _jsx("p", { className: "py-10 text-center text-sm text-muted-foreground", children: words.noData });
    // Said once, in development only: a band has no dashes.
    if (stacked && series.some((each) => each.dashed))
        devWarn('line-chart-stacked-dashed');
    // In a stack, each series' upper edge at each moment, the sums of it and of those under it; none where a value is
    // missing, since the total is not known there.
    const sums = data.map((point) => {
        let sum = 0;
        const edges = [];
        for (const each of visible) {
            const value = valueOf(point, each.key);
            if (value === null)
                return null;
            sum += value;
            edges.push(sum);
        }
        return edges;
    });
    const values = stacked
        ? sums.flatMap((edges) => edges ?? [])
        : visible.flatMap((each) => data.map((point) => valueOf(point, each.key))).filter((value) => value !== null);
    const limits = references.map((reference) => reference.value);
    // A stack stands on zero.
    const domain = niceDomain(Math.min(...values, ...limits), Math.max(...values, ...limits), 4, zero || stacked);
    const tickText = domain.ticks.map(formatTick);
    const M = { top: 14, right: 12, bottom: 24, left: Math.ceil(Math.max(...tickText.map((text) => text.length)) * 6.4) + 12 };
    const iw = Math.max(10, width - M.left - M.right);
    const ih = height - M.top - M.bottom;
    const tMin = times[0];
    const tMax = times[n - 1];
    const x = (t) => M.left + (tMax === tMin ? iw / 2 : ((t - tMin) / (tMax - tMin)) * iw);
    const y = (value) => M.top + ((domain.max - value) / (domain.max - domain.min)) * ih;
    const base = y(domain.min <= 0 && domain.max >= 0 ? 0 : domain.min);
    const axis = timeTicks(tMin, tMax, Math.max(2, Math.floor(iw / 90)), timeZone);
    const daily = axis.unit === 'day' || axis.unit === 'month';
    // A moment as the design writes it elsewhere (formatDay, formatDateTime), in the locale and on its clock: "07 Oct
    // 2026, 09:30".
    const timeText = formatTime ??
        ((t) => new Intl.DateTimeFormat(locale, {
            timeZone,
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            ...(daily ? {} : { hour: '2-digit', minute: '2-digit', hourCycle }),
        }).format(new Date(t)));
    const lines = visible.map((each, place) => {
        const points = data.map((point, index) => {
            const value = stacked ? (sums[index]?.[place] ?? null) : valueOf(point, each.key);
            return value === null ? null : [x(times[index]), y(value)];
        });
        // Drawn through a missing value, or split there.
        const parts = segments(connectGaps ? points.filter((point) => point !== null) : points);
        return { ...each, parts };
    });
    // Each band of a stack, part by part: its upper edge, then back along the upper edge of the band under it (the axis
    // under the first). The parts of every band are split at the same moments.
    const bands = stacked
        ? lines.map((line, place) => line.parts.map((part, index) => {
            const under = place > 0 ? lines[place - 1].parts[index] : part.map(([px]) => [px, base]);
            return `${monotonePath(part)}${backwards(monotonePath(under))}Z`;
        }))
        : [];
    const detailsOf = (index) => details?.(data[index], index) ?? [];
    const pick = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const t = tMin + ((event.clientX - box.left) / Math.max(1, box.width)) * (tMax - tMin);
        setActive(nearest(times, t));
    };
    const onKeyDown = (event) => {
        const page = Math.max(1, Math.round(n / 10));
        const move = {
            ArrowRight: (at) => Math.min(n - 1, (at ?? -1) + 1),
            ArrowLeft: (at) => Math.max(0, (at ?? n) - 1),
            PageUp: (at) => Math.min(n - 1, (at ?? -1) + page),
            PageDown: (at) => Math.max(0, (at ?? n) - page),
            Home: () => 0,
            End: () => n - 1,
            Escape: () => null,
        };
        const go = move[event.key];
        if (!go)
            return;
        event.preventDefault();
        setActive(go);
    };
    const toggle = (index) => {
        const key = series[index].key;
        setHidden((now) => (now.includes(key) ? now.filter((each) => each !== key) : visible.length > 1 ? [...now, key] : now));
    };
    const activeX = active === null ? 0 : x(times[active]);
    // What is marked of a moment read: each value, or in a stack each band's upper edge (none where one is missing).
    const activeValues = active === null
        ? []
        : stacked
            ? (sums[active] ?? []).map((value, place) => ({ key: visible[place].key, color: visible[place].color, value }))
            : visible.flatMap((each) => {
                const value = valueOf(data[active], each.key);
                return value === null ? [] : [{ key: each.key, color: each.color, value }];
            });
    const activeTop = active === null ? 0 : Math.min(...activeValues.map((each) => y(each.value)), base);
    // The total of a moment, written; a dash where a value is missing.
    const totalText = (point, of) => {
        let sum = 0;
        for (const each of of) {
            const value = valueOf(point, each.key);
            if (value === null)
                return '—';
            sum += value;
        }
        return formatValue(sum);
    };
    // In a stack, the tooltip lists the series as they are drawn, the top one first.
    const listed = stacked ? [...visible].reverse() : visible;
    return (_jsxs("div", { ref: rootRef, className: cn('w-full contain-inline-size', className), children: [_jsxs("div", { ref: wrapRef, className: "relative", style: { height }, children: [_jsxs("svg", { width: width, height: height, role: "img", "aria-label": name ?? (stacked ? words.stackedChartName : words.lineChartName)(series.map((each) => each.label)), tabIndex: 0, onKeyDown: onKeyDown, onBlur: () => setActive(null), className: "block touch-pan-y overflow-visible rounded-lg", children: [area && lines.length === 1 && (_jsx("defs", { children: _jsxs("linearGradient", { id: gradient, x1: "0", x2: "0", y1: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: lines[0].color, stopOpacity: 0.2 }), _jsx("stop", { offset: "100%", stopColor: lines[0].color, stopOpacity: 0 })] }) })), domain.ticks.map((tick, index) => (_jsxs("g", { children: [_jsx("line", { x1: M.left, x2: width - M.right, y1: y(tick), y2: y(tick), stroke: tick === 0 ? AXIS_COLOUR : GRID_COLOUR }), _jsx("text", { x: M.left - 8, y: y(tick), textAnchor: "end", dominantBaseline: "middle", className: "fill-muted-foreground text-[11px] tabular-nums", children: tickText[index] })] }, tick))), axis.ticks.map((tick) => (_jsx("text", { x: x(tick), y: height - 6, textAnchor: "middle", className: "fill-muted-foreground text-[11px] tabular-nums", children: formatTimeTick(tick, axis.unit, timeZone, locale, hourCycle) }, tick))), markers.map((marker) => {
                                const at = x(toTime(marker.t));
                                return (_jsxs("g", { children: [_jsx("line", { x1: at, x2: at, y1: M.top, y2: M.top + ih, stroke: AXIS_COLOUR, strokeDasharray: "3 3" }), _jsx("text", { x: at + 4, y: M.top + 2, dominantBaseline: "hanging", className: "fill-muted-foreground text-[11px]", children: marker.label })] }, `${marker.label}-${toTime(marker.t)}`));
                            }), stacked &&
                                lines.map((line, place) => line.parts.map((part, index) => (_jsxs("g", { children: [_jsx(motion.path, { d: bands[place][index], fill: line.color, fillOpacity: 0.3, initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft }), part.length === 1 ? (_jsx("circle", { cx: part[0][0], cy: part[0][1], r: 2, fill: line.color })) : (_jsx(motion.path, { d: monotonePath(part), fill: "none", stroke: line.color, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft }))] }, `${line.key}-${index}`)))), !stacked &&
                                lines.map((line) => line.parts.map((part, index) => {
                                    const d = monotonePath(part);
                                    const fill = area && lines.length === 1
                                        ? `${d}L${part[part.length - 1][0].toFixed(2)} ${base.toFixed(2)}L${part[0][0].toFixed(2)} ${base.toFixed(2)}Z`
                                        : null;
                                    return (_jsxs("g", { children: [fill && (_jsx(motion.path, { d: fill, fill: `url(#${gradient})`, initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft })), part.length === 1 ? (_jsx("circle", { cx: part[0][0], cy: part[0][1], r: 2, fill: line.color })) : (_jsx(motion.path, { d: d, fill: "none", stroke: line.color, strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: line.dashed ? '5 4' : undefined, 
                                                // A dashed line fades in: drawing it in would undo its dashes.
                                                initial: draw ? (line.dashed ? { opacity: 0 } : { pathLength: 0 }) : false, animate: line.dashed ? { opacity: 1 } : { pathLength: 1 }, transition: motionTransitions.easeSoft }))] }, `${line.key}-${index}`));
                                })), references.map((reference) => (_jsxs("g", { children: [_jsx("line", { x1: M.left, x2: width - M.right, y1: y(reference.value), y2: y(reference.value), stroke: METER_COLOUR[reference.tone ?? 'neutral'], strokeDasharray: "6 4", strokeWidth: 1.25 }), reference.label && (_jsx("text", { x: width - M.right, y: y(reference.value) - 4, textAnchor: "end", className: "fill-muted-foreground text-[11px]", children: reference.label }))] }, `${reference.value}-${reference.label ?? ''}`))), active !== null && (_jsxs("g", { children: [_jsx("line", { x1: activeX, x2: activeX, y1: M.top, y2: M.top + ih, stroke: AXIS_COLOUR }), activeValues.map((each) => (_jsx("circle", { cx: activeX, cy: y(each.value), r: 3.5, fill: each.color, className: "stroke-surface", strokeWidth: 1.5 }, each.key)))] })), _jsx("rect", { x: M.left, y: M.top, width: iw, height: ih, fill: "transparent", onPointerMove: pick, onPointerDown: pick, onPointerLeave: (event) => event.pointerType === 'mouse' && setActive(null) })] }), _jsx(Tooltip, { pos: active === null ? null : { x: activeX, y: activeTop }, boundsWidth: width, children: active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1.5 font-medium tabular-nums text-foreground", children: timeText(times[active]) }), _jsxs("ul", { className: "space-y-1", children: [listed.map((each) => {
                                            const value = valueOf(data[active], each.key);
                                            return (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsxs("span", { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx("span", { "aria-hidden": true, className: "inline-block size-2 rounded-full", style: { background: each.color } }), each.label] }), _jsx("span", { className: "tabular-nums text-foreground", children: value === null ? '—' : formatValue(value) })] }, each.key));
                                        }), stacked && (_jsxs("li", { className: "flex items-center justify-between gap-4 border-t border-border pt-1", children: [_jsx("span", { className: "text-muted-foreground", children: words.total }), _jsx("span", { className: "font-medium tabular-nums text-foreground", children: totalText(data[active], visible) })] }))] }), detailsOf(active).length > 0 && (_jsx("ul", { className: "mt-1.5 space-y-1 border-t border-border pt-1.5", children: detailsOf(active).map((detail) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "text-muted-foreground", children: detail.label }), _jsx("span", { className: "tabular-nums text-foreground", children: detail.value })] }, detail.label))) }))] })) })] }), showLegend && series.length > 1 && (_jsx(ChartLegend, { label: words.seriesLegend, className: "mt-3", items: series.map((each, index) => ({
                    label: each.label,
                    color: colours[index],
                    shape: stacked ? 'square' : each.dashed ? 'dashed' : 'line',
                    shown: !hidden.includes(each.key),
                })), onToggle: toggle })), _jsx("div", { className: "sr-only", children: _jsxs("table", { children: [_jsx("caption", { children: name ?? words.tableCaption }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: words.timeColumn }), series.map((each) => (_jsx("th", { scope: "col", children: each.label }, each.key))), stacked && _jsx("th", { scope: "col", children: words.total }), details && _jsx("th", { scope: "col", children: words.detailsColumn })] }) }), _jsx("tbody", { children: data.map((point, index) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: timeText(times[index]) }), series.map((each) => {
                                        const value = valueOf(point, each.key);
                                        return _jsx("td", { children: value === null ? '—' : formatValue(value) }, each.key);
                                    }), stacked && _jsx("td", { children: totalText(point, series) }), details && _jsx("td", { children: detailsText(detailsOf(index)) })] }, times[index]))) })] }) })] }));
}
