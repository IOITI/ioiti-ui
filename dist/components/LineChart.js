import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { AnimatePresence, motion, useReducedMotionConfig } from 'framer-motion';
import { memo, useCallback, useContext, useId, useMemo, useRef, useState } from 'react';
import { announce } from '../lib/announce.js';
import { useChanged } from '../lib/changed.js';
import { seriesColours } from '../lib/chart-colours.js';
import { detailsText } from '../lib/chart-details.js';
import { areaOf, bandOf, curveOf, lineOf, placeOn, scaleOver } from '../lib/chart-frame.js';
import { useChartGlide } from '../lib/chart-glide.js';
import { ChartGroupContext, nearestOf, useReadPlace } from '../lib/chart-group.js';
import { usePlayed } from '../lib/chart-played.js';
import { Tooltip, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js';
import { formatTimeTick, niceDomain, timeTicks } from '../lib/chart-scale.js';
import { momentsShown } from '../lib/chart-window.js';
import { devWarn } from '../lib/dev.js';
import { useHeldChart, useHeldTo } from '../lib/held-span.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { useRoomyHeight } from '../lib/room-to-spare.js';
import { cn } from '../lib/utils.js';
import { ChartOverview } from './chart-overview.js';
import { InPlot, Limits, Markers, PlaceAxis, PlayedMoment, PlayedPlot, ReadMoment, ValueAxis } from './chart-parts.js';
import { useChartSpan, useSpanBand, useSpanDrag } from './chart-span.js';
import { ChartLegend } from './ChartLegend.js';
import { useLocale, useMessages } from './locale-context.js';
import { Button } from './ui/button.js';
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
const DAY = 86_400_000;
const HOUR = 3_600_000;
/** Whether moments are whole days apart, a day of a change of clock an hour longer or shorter. */
const dayApart = (times) => times.every((t) => {
    const over = (t - times[0]) % DAY;
    return over <= HOUR || over >= DAY - HOUR;
});
/** The lines of a chart: one that is hidden fades as the others move, unless the chart is still. */
function Lines({ still, children }) {
    return still ? children : _jsx(AnimatePresence, { initial: false, presenceAffectsLayout: false, children: children });
}
/** The formats of its moments already made, as those of its axis (chart-scale.ts). */
const momentFormats = new Map();
/** A moment as the design writes it elsewhere (formatDay, formatDateTime), in the locale and on its clock: "07 Oct 2026, 09:30". */
function momentText(locale, timeZone, daily, hourCycle) {
    const key = `${locale}|${timeZone}|${daily}|${hourCycle}`;
    let format = momentFormats.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(locale, {
            timeZone,
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            ...(daily ? {} : { hour: '2-digit', minute: '2-digit', hourCycle }),
        });
        momentFormats.set(key, format);
    }
    const made = format;
    return (t) => made.format(new Date(t));
}
/** The total of a moment, written; a dash where a value is missing. */
function totalText(point, of, formatValue) {
    let sum = 0;
    for (const each of of) {
        const value = valueOf(point, each.key);
        if (value === null)
            return '—';
        sum += value;
    }
    return formatValue(sum);
}
/** The rows a screen reader reads, written when what they say changes, never at each moment read: they may be thousands. */
const Rows = memo(function Rows({ data, series, stacked, details, formatValue, formatTime, locale, timeZone, daily, hourCycle }) {
    const timeText = formatTime ?? momentText(locale, timeZone, daily, hourCycle);
    return data.map((point, index) => {
        const time = toTime(point.t);
        return (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: timeText(time) }), series.map((each) => {
                    const value = valueOf(point, each.key);
                    return _jsx("td", { children: value === null ? '—' : formatValue(value) }, each.key);
                }), stacked && _jsx("td", { children: totalText(point, series, formatValue) }), details && _jsx("td", { children: detailsText(details(point, index) ?? []) })] }, time));
    });
});
/**
 * Values over time, up to four series compared, in the design's colours: a balance, runs side by side, a
 * delay against its limit; or stacked, the parts of a total. Its points are read by pointer or keyboard, and given
 * to screen readers as a table. For a value as it arrives, `LiveLineChart`; for categories, `BarChart`.
 */
export function LineChart({ data, series, area = false, stacked = false, references = [], markers = [], zero = false, height: ownHeight = 240, timeZone = 'UTC', formatValue: givenFormatValue, formatTick: givenFormatTick, formatTime, details, connectGaps = false, span: givenSpan, defaultSpan, onSpanChange, overview = false, showLegend = true, animated = true, 'aria-label': name, className, }) {
    const reduce = useReducedMotionConfig();
    const draw = animated && !reduce;
    const height = useRoomyHeight(ownHeight);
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
    const [rowsDaily, setRowsDaily] = useState(false);
    const n = data.length;
    // Its moments and its lines, worked out once for its data: it is drawn again a few times a second while a stretch is held.
    const { times, sums, every } = useMemo(() => {
        const colours = seriesColours(series.map((each) => each.color));
        const times = data.map((point) => toTime(point.t));
        // In a stack, each series' upper edge at each moment, the sums of it and of those under it; none where a value is
        // missing, since the total is not known there.
        const sums = data.map((point) => {
            let sum = 0;
            const edges = [];
            for (const each of series) {
                // One hidden is a band of no height, on the one under it: from there it comes back.
                const value = hidden.includes(each.key) ? 0 : valueOf(point, each.key);
                if (value === null)
                    return null;
                sum += value;
                edges.push(sum);
            }
            return edges;
        });
        // A line is of as many parts as its gaps leave; those of a stack are the upper edges of its bands, split at the same
        // moments. Those hidden too, out of sight: one that goes, or comes back, moves with the scale of the others as it fades.
        const every = series.map((each, place) => {
            const points = data.map((point, index) => {
                const value = stacked ? (sums[index]?.[place] ?? null) : valueOf(point, each.key);
                return value === null ? null : [times[index], value];
            });
            return {
                ...each,
                color: colours[place],
                shown: !hidden.includes(each.key),
                // Drawn through a missing value, or split there.
                parts: segments(connectGaps ? points.filter((point) => point !== null) : points),
                under: series[place - 1]?.key,
            };
        });
        return { times, sums, every };
    }, [data, series, hidden, stacked, connectGaps]);
    const [read, setActive] = useReadPlace(times);
    const group = useContext(ChartGroupContext);
    useDismissOutside(
    // Charts read together are let go of together: a press on another of them reads it.
    group?.box ?? wrapRef, read !== null, useCallback(() => setActive(null), [setActive]));
    const visible = every.filter((each) => each.shown);
    // Once a series is hidden or shown, a line that comes fades in where it is, rather than being drawn from its start.
    const chosen = useChanged(hidden.join('\n'));
    const arrived = chosen || !draw;
    // The stretch shown, from its first moment to its last: one that holds fewer than two is the whole. Held in the strip under
    // it, or under another of its group, it is where the hand takes it.
    const { chosen: chosenSpan, setSpan, held } = useChartSpan({ span: givenSpan, defaultSpan, onSpanChange, overview });
    const heldTo = useHeldTo(held);
    const asked = heldTo ?? chosenSpan;
    const within = momentsShown(times, asked, heldTo !== null);
    const span = within && asked;
    const [first, last] = within ?? [0, n - 1];
    const inSight = (index) => index >= first && index <= last;
    /** What it shows while nothing is held, for the window of its strip. */
    const resting = chosenSpan && momentsShown(times, chosenSpan, false) ? { from: Math.max(chosenSpan.from, times[0]), to: Math.min(chosenSpan.to, times[n - 1]) } : { from: times[0], to: times[n - 1] };
    // Another moment read elsewhere may be out of it.
    const active = read !== null && inSight(read) ? read : null;
    const band = useSpanBand();
    /** Where the keys began to extend a stretch from. */
    const anchor = useRef(null);
    const values = stacked
        ? sums.filter((_, index) => inSight(index)).flatMap((edges) => edges ?? [])
        : visible.flatMap((each) => data.slice(first, last + 1).map((point) => valueOf(point, each.key))).filter((value) => value !== null);
    const limits = references.map((reference) => reference.value);
    // A stack stands on zero.
    const domain = niceDomain(Math.min(...values, ...limits), Math.max(...values, ...limits), 4, zero || stacked);
    const tickText = domain.ticks.map(formatTick);
    const M = { top: 14, right: 12, bottom: 24, left: Math.ceil(Math.max(...tickText.map((text) => text.length)) * 6.4) + 12 };
    const iw = Math.max(10, width - M.left - M.right);
    const ih = height - M.top - M.bottom;
    const [tMin, tMax] = n === 0 ? [0, 0] : span ? [Math.max(span.from, times[0]), Math.min(span.to, times[n - 1])] : [times[0], times[n - 1]];
    // What is drawn: its window, its scale and its lines.
    const [scaleX, scaleY] = [scaleOver(tMin, tMax), scaleOver(domain.max, domain.min)];
    const drawing = {
        moments: times,
        left: M.left,
        cut: span !== null,
        x: scaleX,
        y: scaleY,
        base: placeOn(scaleY, domain.min <= 0 && domain.max >= 0 ? 0 : domain.min),
        lines: Object.fromEntries(every.map((each) => [each.key, lineOf(each.parts, scaleX, scaleY)])),
    };
    // New data glides in: everything drawn below stands where *at*, the drawing on its way, has it.
    const chart = useChartGlide(drawing, { width, height: ih, top: M.top, right: M.right }, { empty: n === 0, still: !draw });
    useHeldChart(held, chart);
    const played = usePlayed(chart, visible.map((each) => each.key), times);
    /** The moment in sight nearest *t*, by its index. */
    const nearestShown = (t) => Math.min(last, Math.max(first, nearestOf(times, t)));
    // The stretch between two places of the chart, or two moments, its ends on moments it has; the whole again.
    const choose = (one, other) => {
        const [from, to] = [Math.min(one, other), Math.max(one, other)].map((index) => times[index]);
        if (from === to)
            return;
        held?.drop();
        setSpan?.({ from, to });
        setActive(null);
        announce(words.spanShown({ from: timeText(from), to: timeText(to) }));
    };
    const showWhole = () => {
        if (!span)
            return;
        held?.drop();
        setSpan?.(null);
        setActive(null);
        announce(words.wholeShown);
    };
    const drag = useSpanDrag({
        band,
        plot: [M.left, M.left + iw],
        choose: setSpan ? (from, to) => choose(...[from, to].map((x) => nearestShown(tMin + ((x - M.left) / iw) * (tMax - tMin)))) : null,
    });
    if (n === 0)
        return _jsx("p", { className: "py-10 text-center text-sm text-muted-foreground", children: words.noData });
    // Said once, in development only: a band has no dashes.
    if (stacked && series.some((each) => each.dashed))
        devWarn('line-chart-stacked-dashed');
    // A point a day has no hours to say, however few of its days are shown: not on the axis, nor beside a day.
    const aDayEach = span !== null && dayApart(times);
    const ticks = Math.max(2, Math.floor(iw / 90));
    // As it is held, those a little out of sight too, on each side: the hand brings them before the axis is worked out again.
    const beyond = heldTo ? 0.5 : 0;
    const [from, to] = [tMin - (tMax - tMin) * beyond, tMax + (tMax - tMin) * beyond];
    const axis = timeTicks(from, to, (aDayEach ? Math.max(1, Math.min(ticks, Math.floor((tMax - tMin) / DAY))) : ticks) * (1 + 2 * beyond), timeZone);
    const daily = aDayEach || axis.unit === 'day' || axis.unit === 'month';
    // Its table, of maybe thousands of rows, is written again once it is let go of only.
    if (heldTo === null && rowsDaily !== daily)
        setRowsDaily(daily);
    const timeText = formatTime ?? momentText(locale, timeZone, daily, hourCycle);
    /** A part of a line in a drawing, which has it no more once its series is gone; nothing is then written of it. */
    const partOf = (at, key, index) => at.lines[key]?.[index];
    const detailsOf = (index) => details?.(data[index], index) ?? [];
    const pick = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const t = tMin + ((event.clientX - box.left) / Math.max(1, box.width)) * (tMax - tMin);
        setActive(nearestShown(t));
    };
    const letGo = () => {
        anchor.current = null;
        band.show(null);
    };
    const onKeyDown = (event) => {
        const page = Math.max(1, Math.round((last - first + 1) / 10));
        const move = {
            ArrowRight: (at) => Math.min(last, (at ?? first - 1) + 1),
            ArrowLeft: (at) => Math.max(first, (at ?? last + 1) - 1),
            PageUp: (at) => Math.min(last, (at ?? first - 1) + page),
            PageDown: (at) => Math.max(first, (at ?? last + 1) - page),
            Home: () => first,
            End: () => last,
        };
        if (event.key === 'Escape') {
            // Nothing to give up: it is left to what is around the chart (a dialog, a panel made large).
            if (anchor.current === null && active === null && !(span && setSpan))
                return;
            event.preventDefault();
            // A step at a time: the stretch being extended, the moment read, the stretch shown.
            if (anchor.current !== null)
                letGo();
            else if (active !== null)
                setActive(null);
            else
                showWhole();
            return;
        }
        if (event.key === 'Enter' && anchor.current !== null && active !== null) {
            event.preventDefault();
            const from = anchor.current;
            letGo();
            choose(from, active);
            return;
        }
        const go = move[event.key];
        if (!go)
            return;
        event.preventDefault();
        const to = go(active);
        setActive(to);
        if (!event.shiftKey || !setSpan)
            return letGo();
        anchor.current ??= active ?? to;
        band.show([chart.x(times[anchor.current]), chart.x(times[to])]);
    };
    const toggle = (index) => {
        const key = series[index].key;
        setHidden((now) => (now.includes(key) ? now.filter((each) => each !== key) : visible.length > 1 ? [...now, key] : now));
    };
    // What is marked of a moment read: each value, or in a stack each band's upper edge (none where one is missing).
    const activeValues = active === null
        ? []
        : stacked
            ? (sums[active] ?? []).flatMap((value, place) => (every[place].shown ? [{ key: every[place].key, color: every[place].color, value }] : []))
            : visible.flatMap((each) => {
                const value = valueOf(data[active], each.key);
                return value === null ? [] : [{ key: each.key, color: each.color, value }];
            });
    const activeTop = Math.min(...activeValues.map((each) => chart.y(each.value)), chart.plotOf(drawing).y(drawing.base));
    // In a stack, the tooltip lists the series as they are drawn, the top one first.
    const listed = stacked ? [...visible].reverse() : visible;
    const chartName = name ?? (stacked ? words.stackedChartName : words.lineChartName)(series.map((each) => each.label));
    return (_jsxs("div", { ref: rootRef, className: cn('w-full contain-inline-size', className), children: [_jsxs("div", { ref: wrapRef, className: "relative", style: { height }, children: [_jsxs("svg", { width: width, height: height, role: "img", "aria-label": chartName, tabIndex: 0, onKeyDown: onKeyDown, onBlur: () => {
                            letGo();
                            setActive(null);
                        }, className: cn('block touch-pan-y overflow-visible rounded-lg', setSpan && 'select-none'), children: [area && visible.length === 1 && (_jsx("defs", { children: _jsxs("linearGradient", { id: gradient, x1: "0", x2: "0", y1: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: visible[0].color, stopOpacity: 0.2 }), _jsx("stop", { offset: "100%", stopColor: visible[0].color, stopOpacity: 0 })] }) })), _jsx(ValueAxis, { chart: chart, ticks: domain.ticks, texts: tickText }), _jsx(PlaceAxis, { chart: chart, ticks: axis.ticks, scale: axis.unit, y: height - 6, say: (tick) => formatTimeTick(tick, axis.unit, timeZone, locale, hourCycle) }), _jsxs(PlayedPlot, { chart: chart, played: played, children: [_jsx(Markers, { chart: chart, markers: markers.map((marker) => ({ at: toTime(marker.t), label: marker.label })) }), _jsx(InPlot, { chart: chart, children: _jsx(Lines, { still: chart.still, children: visible.map((line) => (_jsx(motion.g, { initial: arrived ? { opacity: 0 } : false, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeSoft, children: line.parts.map((part, index) => (_jsxs("g", { children: [stacked && (_jsx(motion.path, { ...chart.drawn(`band:${line.key}:${index}`, (at) => {
                                                                const upper = partOf(at, line.key, index);
                                                                return upper ? { d: bandOf(upper, line.under === undefined ? undefined : partOf(at, line.under, index), at, chart.plotOf(at)) } : {};
                                                            }), fill: line.color, fillOpacity: 0.3, initial: arrived ? false : { opacity: 0 }, animate: { opacity: 1 }, transition: motionTransitions.easeSoft })), !stacked && area && visible.length === 1 && (_jsx(motion.path, { ...chart.drawn(`area:${line.key}:${index}`, (at) => {
                                                                const upper = partOf(at, line.key, index);
                                                                return upper ? { d: areaOf(upper, at, chart.plotOf(at)) } : {};
                                                            }), fill: `url(#${gradient})`, initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft })), part.length === 1 ? (_jsx("circle", { ...chart.drawn(`point:${line.key}:${index}`, (at) => chart.point(line.key, ...part[0], at)), r: 2, fill: line.color })) : (_jsx(motion.path, { ...chart.drawn(`line:${line.key}:${index}`, (at) => {
                                                                const there = partOf(at, line.key, index);
                                                                return there ? { d: curveOf(there, at, chart.plotOf(at)) } : {};
                                                            }), fill: "none", stroke: line.color, strokeWidth: stacked ? 1.5 : 1.75, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: line.dashed && !stacked ? '5 4' : undefined, 
                                                            // A dashed line fades in, as a band's edge does: drawing it in would undo its dashes.
                                                            initial: arrived ? false : line.dashed || stacked ? { opacity: 0 } : { pathLength: 0 }, animate: line.dashed || stacked ? { opacity: 1 } : { pathLength: 1 }, transition: motionTransitions.easeSoft }))] }, index))) }, line.key))) }) })] }), _jsx(Limits, { chart: chart, limits: references }), _jsx(PlayedMoment, { chart: chart, played: played, lines: visible }), _jsx(ReadMoment, { chart: chart, moment: active === null ? null : times[active], points: activeValues }), setSpan && _jsx("rect", { ref: band.ref, visibility: "hidden", y: M.top, height: ih, fill: "var(--chart-series)", fillOpacity: 0.14 }), _jsx("rect", { x: M.left, y: M.top, width: iw, height: ih, fill: "transparent", className: cn(setSpan && 'cursor-crosshair'), onPointerMove: (event) => {
                                    pick(event);
                                    drag.move(event);
                                }, onPointerDown: (event) => {
                                    letGo();
                                    pick(event);
                                    drag.down(event);
                                }, onPointerUp: drag.up, onPointerCancel: drag.cancel, onDoubleClick: showWhole, onPointerLeave: (event) => event.pointerType === 'mouse' && setActive(null) })] }), _jsx(Tooltip, { pos: active === null ? null : { x: chart.x(times[active]), y: activeTop }, boundsWidth: width, children: active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1.5 font-medium tabular-nums text-foreground", children: timeText(times[active]) }), _jsxs("ul", { className: "space-y-1", children: [listed.map((each) => {
                                            const value = valueOf(data[active], each.key);
                                            return (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsxs("span", { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx("span", { "aria-hidden": true, className: "inline-block size-2 rounded-full", style: { background: each.color } }), each.label] }), _jsx("span", { className: "tabular-nums text-foreground", children: value === null ? '—' : formatValue(value) })] }, each.key));
                                        }), stacked && (_jsxs("li", { className: "flex items-center justify-between gap-4 border-t border-border pt-1", children: [_jsx("span", { className: "text-muted-foreground", children: words.total }), _jsx("span", { className: "font-medium tabular-nums text-foreground", children: totalText(data[active], visible, formatValue) })] }))] }), detailsOf(active).length > 0 && (_jsx("ul", { className: "mt-1.5 space-y-1 border-t border-border pt-1.5", children: detailsOf(active).map((detail) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "text-muted-foreground", children: detail.label }), _jsx("span", { className: "tabular-nums text-foreground", children: detail.value })] }, detail.label))) }))] })) }), _jsx(AnimatePresence, { children: span && setSpan && (_jsx(motion.div, { className: "absolute right-3 top-0", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeSoft, children: _jsx(Button, { size: "xs", variant: "outline", className: "bg-surface", onClick: (event) => {
                                    // It goes as it is pressed: the keys go on from the chart.
                                    if (document.activeElement === event.currentTarget)
                                        wrapRef.current?.querySelector('svg')?.focus();
                                    showWhole();
                                }, children: words.wholePeriod }) })) })] }), overview && held && (_jsx(ChartOverview, { name: chartName, times: times, lines: every, stacked: stacked, zero: zero, width: width, still: !draw, shown: resting, held: held, say: timeText, onChoose: (span, byKeys) => {
                    if (span?.from === chosenSpan?.from && span?.to === chosenSpan?.to)
                        return;
                    setSpan?.(span);
                    // The thumb the keys move says where it is.
                    if (!byKeys)
                        announce(span ? words.spanShown({ from: timeText(span.from), to: timeText(span.to) }) : words.wholeShown);
                } })), showLegend && series.length > 1 && (_jsx(ChartLegend, { label: words.seriesLegend, className: "mt-3", items: series.map((each, index) => ({
                    label: each.label,
                    color: every[index].color,
                    shape: stacked ? 'square' : each.dashed ? 'dashed' : 'line',
                    shown: !hidden.includes(each.key),
                })), onToggle: toggle })), _jsx("div", { className: "sr-only", children: _jsxs("table", { children: [_jsxs("caption", { children: [name ?? words.tableCaption, span && `. ${words.spanShown({ from: timeText(tMin), to: timeText(tMax) })}`] }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: words.timeColumn }), series.map((each) => (_jsx("th", { scope: "col", children: each.label }, each.key))), stacked && _jsx("th", { scope: "col", children: words.total }), details && _jsx("th", { scope: "col", children: words.detailsColumn })] }) }), _jsx("tbody", { children: _jsx(Rows, { data: data, series: series, stacked: stacked, details: details, formatValue: formatValue, formatTime: formatTime, locale: locale, timeZone: timeZone, daily: rowsDaily, hourCycle: hourCycle }) })] }) })] }));
}
