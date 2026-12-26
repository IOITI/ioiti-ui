import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { motion, useReducedMotionConfig } from 'framer-motion';
import { useCallback, useId, useRef, useState } from 'react';
import { seriesColours } from '../lib/chart-colours.js';
import { detailsText } from '../lib/chart-details.js';
import { areaOf, curveOf, lineOf, placeOn, pointsOf, scaleOver, strokeBack, strokePath } from '../lib/chart-frame.js';
import { useChartGlide } from '../lib/chart-glide.js';
import { Tooltip, useActivePlace, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js';
import { formatTimeTick, niceDomain, timeTicks } from '../lib/chart-scale.js';
import { monotonePath } from '../lib/dashboard-chart-utils.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { devWarn } from '../lib/dev.js';
import { cn } from '../lib/utils.js';
import { InPlot, Limits, Markers, PlaceAxis, ReadMoment, ValueAxis } from './chart-parts.js';
import { ChartLegend } from './ChartLegend.js';
import { useLocale, useMessages } from './locale-context.js';
const toTime = (t) => (typeof t === 'number' ? t : new Date(t).getTime());
const valueOf = (point, key) => {
    const value = point[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};
/** The line's points (a moment, a value), split where a value is missing: a gap is not a line through nothing. */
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
/** A part of a band of a stack: along its upper edge, then back along the upper edge of the band under it. */
function bandOf(upper, under, drawing, plot) {
    // The first band stands on zero.
    if (!under && drawing.gliding)
        return areaOf(upper, drawing, plot);
    return upper
        .map((edge, index) => {
        const below = under?.[index] ?? edge.map((knot) => ({ ...knot, y: drawing.base, lean: 0 }));
        return drawing.gliding
            ? `${strokePath(edge, drawing, plot)}${strokeBack(below, drawing, plot)}Z`
            : `${monotonePath(pointsOf(edge, plot))}${backwards(monotonePath(pointsOf(below, plot)))}Z`;
    })
        .join('');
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
    const n = data.length;
    const [active, setActive] = useActivePlace(n);
    useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), [setActive]));
    const colours = seriesColours(series.map((each) => each.color));
    const visible = series.map((each, index) => ({ ...each, color: colours[index] })).filter((each) => !hidden.includes(each.key));
    const times = data.map((point) => toTime(point.t));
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
    const [tMin, tMax] = n === 0 ? [0, 0] : [times[0], times[n - 1]];
    // What is drawn: its window, its scale and its lines, a part for each piece its gaps leave (in a stack, the upper edges
    // of the bands, whose parts are split at the same moments).
    const [scaleX, scaleY] = [scaleOver(tMin, tMax), scaleOver(domain.max, domain.min)];
    const parts = visible.map((each, place) => {
        const points = data.map((point, index) => {
            const value = stacked ? (sums[index]?.[place] ?? null) : valueOf(point, each.key);
            return value === null ? null : [times[index], value];
        });
        // Drawn through a missing value, or split there.
        return segments(connectGaps ? points.filter((point) => point !== null) : points);
    });
    const drawing = {
        moments: times,
        left: M.left,
        x: scaleX,
        y: scaleY,
        base: placeOn(scaleY, domain.min <= 0 && domain.max >= 0 ? 0 : domain.min),
        lines: Object.fromEntries(visible.map((each, place) => [each.key, lineOf(parts[place], scaleX, scaleY)])),
    };
    // New data glides in: everything drawn below stands where *at*, the drawing on its way, has it.
    const chart = useChartGlide(drawing, { width, height: ih, top: M.top, right: M.right }, { empty: n === 0, still: !draw });
    if (n === 0)
        return _jsx("p", { className: "py-10 text-center text-sm text-muted-foreground", children: words.noData });
    // Said once, in development only: a band has no dashes.
    if (stacked && series.some((each) => each.dashed))
        devWarn('line-chart-stacked-dashed');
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
    const lines = visible.map((each, place) => ({ ...each, parts: parts[place] }));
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
    // What is marked of a moment read: each value, or in a stack each band's upper edge (none where one is missing).
    const activeValues = active === null
        ? []
        : stacked
            ? (sums[active] ?? []).map((value, place) => ({ key: visible[place].key, color: visible[place].color, value }))
            : visible.flatMap((each) => {
                const value = valueOf(data[active], each.key);
                return value === null ? [] : [{ key: each.key, color: each.color, value }];
            });
    const activeTop = Math.min(...activeValues.map((each) => chart.y(each.value)), chart.plotOf(drawing).y(drawing.base));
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
    return (_jsxs("div", { ref: rootRef, className: cn('w-full contain-inline-size', className), children: [_jsxs("div", { ref: wrapRef, className: "relative", style: { height }, children: [_jsxs("svg", { width: width, height: height, role: "img", "aria-label": name ?? (stacked ? words.stackedChartName : words.lineChartName)(series.map((each) => each.label)), tabIndex: 0, onKeyDown: onKeyDown, onBlur: () => setActive(null), className: "block touch-pan-y overflow-visible rounded-lg", children: [area && lines.length === 1 && (_jsx("defs", { children: _jsxs("linearGradient", { id: gradient, x1: "0", x2: "0", y1: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: lines[0].color, stopOpacity: 0.2 }), _jsx("stop", { offset: "100%", stopColor: lines[0].color, stopOpacity: 0 })] }) })), _jsx(ValueAxis, { chart: chart, ticks: domain.ticks, texts: tickText }), _jsx(PlaceAxis, { chart: chart, ticks: axis.ticks, scale: axis.unit, y: height - 6, say: (tick) => formatTimeTick(tick, axis.unit, timeZone, locale, hourCycle) }), _jsx(Markers, { chart: chart, markers: markers.map((marker) => ({ at: toTime(marker.t), label: marker.label })) }), _jsxs(InPlot, { chart: chart, children: [stacked &&
                                        lines.map((line, place) => line.parts.map((part, index) => (_jsxs("g", { children: [_jsx(motion.path, { ...chart.drawn(`band:${line.key}:${index}`, (at) => ({
                                                        d: bandOf(at.lines[line.key][index], place > 0 ? at.lines[lines[place - 1].key][index] : undefined, at, chart.plotOf(at)),
                                                    })), fill: line.color, fillOpacity: 0.3, initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft }), part.length === 1 ? (_jsx("circle", { ...chart.drawn(`point:${line.key}:${index}`, (at) => chart.point(line.key, ...part[0], at)), r: 2, fill: line.color })) : (_jsx(motion.path, { ...chart.drawn(`line:${line.key}:${index}`, (at) => ({ d: curveOf(at.lines[line.key][index], at, chart.plotOf(at)) })), fill: "none", stroke: line.color, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft }))] }, `${line.key}-${index}`)))), !stacked &&
                                        lines.map((line) => line.parts.map((part, index) => (_jsxs("g", { children: [area && lines.length === 1 && (_jsx(motion.path, { ...chart.drawn(`area:${line.key}:${index}`, (at) => ({ d: areaOf(at.lines[line.key][index], at, chart.plotOf(at)) })), fill: `url(#${gradient})`, initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft })), part.length === 1 ? (_jsx("circle", { ...chart.drawn(`point:${line.key}:${index}`, (at) => chart.point(line.key, ...part[0], at)), r: 2, fill: line.color })) : (_jsx(motion.path, { ...chart.drawn(`line:${line.key}:${index}`, (at) => ({ d: curveOf(at.lines[line.key][index], at, chart.plotOf(at)) })), fill: "none", stroke: line.color, strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: line.dashed ? '5 4' : undefined, 
                                                    // A dashed line fades in: drawing it in would undo its dashes.
                                                    initial: draw ? (line.dashed ? { opacity: 0 } : { pathLength: 0 }) : false, animate: line.dashed ? { opacity: 1 } : { pathLength: 1 }, transition: motionTransitions.easeSoft }))] }, `${line.key}-${index}`))))] }), _jsx(Limits, { chart: chart, limits: references }), active !== null && _jsx(ReadMoment, { chart: chart, moment: times[active], points: activeValues }), _jsx("rect", { x: M.left, y: M.top, width: iw, height: ih, fill: "transparent", onPointerMove: pick, onPointerDown: pick, onPointerLeave: (event) => event.pointerType === 'mouse' && setActive(null) })] }), _jsx(Tooltip, { pos: active === null ? null : { x: chart.x(times[active]), y: activeTop }, boundsWidth: width, children: active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1.5 font-medium tabular-nums text-foreground", children: timeText(times[active]) }), _jsxs("ul", { className: "space-y-1", children: [listed.map((each) => {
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
