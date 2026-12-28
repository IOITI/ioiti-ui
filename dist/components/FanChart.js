import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { motion, useReducedMotionConfig } from 'framer-motion';
import { memo, useCallback, useContext, useRef, useState } from 'react';
import { MUTED_COLOUR, seriesColours } from '../lib/chart-colours.js';
import { detailsText } from '../lib/chart-details.js';
import { curveOf, lineOf, pointsOf, scaleOver, tenths } from '../lib/chart-frame.js';
import { useChartGlide } from '../lib/chart-glide.js';
import { ChartGroupContext, nearestOf, useReadPlace } from '../lib/chart-group.js';
import { usePlayed } from '../lib/chart-played.js';
import { Tooltip, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js';
import { niceDomain, niceStep } from '../lib/chart-scale.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { useRoomyHeight } from '../lib/room-to-spare.js';
import { cn } from '../lib/utils.js';
import { InPlot, Limits, Markers, PlaceAxis, PlayedMoment, PlayedPlot, ReadMoment, ValueAxis } from './chart-parts.js';
import { ChartLegend } from './ChartLegend.js';
import { useMessages } from './locale-context.js';
const valueOf = (point, key) => {
    const value = point[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};
/** The points of a line (a place, a value), split where a value is missing. */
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
/** The edges of a band, over the places that have them both. */
function edgesOf(data, band) {
    const both = data.map((point) => valueOf(point, band.lower) !== null && valueOf(point, band.upper) !== null);
    const edge = (key) => segments(data.map((point, index) => (both[index] ? [point.x, valueOf(point, key)] : null)));
    return { lower: edge(band.lower), upper: edge(band.upper) };
}
/** What a band's edges are named in the drawing, apart from the lines. */
const edgeName = (band, edge) => `${edge}-edge:${band.label}`;
/** A part of a band: the upper edge forward, the lower one back. */
function outline(upper, lower, plot, gliding = false) {
    const length = gliding ? tenths : (value) => value.toFixed(2);
    const written = (stroke) => pointsOf(stroke, plot).map(([x, y]) => `${length(x)} ${length(y)}`);
    return upper.map((edge, index) => `M${written(edge).join('L')}L${written(lower[index]).reverse().join('L')}Z`).join('');
}
/** Ticks inside a range of x, at a nice step: none beyond the data. */
function xTicks(min, max, count) {
    if (max === min)
        return [min];
    const step = niceStep((max - min) / count);
    const ticks = [];
    for (let tick = Math.ceil(min / step) * step; tick <= max + step / 1e6; tick += step)
        ticks.push(Number(tick.toFixed(10)));
    return ticks;
}
/** A band's two edges at a place, written; a dash where one is missing. */
function bandText(point, band, formatValue, range) {
    const low = valueOf(point, band.lower);
    const high = valueOf(point, band.upper);
    return low === null || high === null ? '—' : range({ low: formatValue(low), high: formatValue(high) });
}
/** The rows a screen reader reads, written when what they say changes, never at each place read (see LineChart). */
const Rows = memo(function Rows({ data, lines, bands, details, formatX, formatValue }) {
    const words = useMessages().chart;
    return data.map((point, index) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: formatX(point.x) }), lines.map((line) => {
                const value = valueOf(point, line.key);
                return _jsx("td", { children: value === null ? '—' : formatValue(value) }, line.key);
            }), bands.map((band) => (_jsx("td", { children: bandText(point, band, formatValue, words.bandRange) }, band.label))), details && _jsx("td", { children: detailsText(details(point, index) ?? []) })] }, point.x)));
});
/**
 * What was expected as ranges that widen, and what happened over them: the bands of a forecast or of a
 * simulation (where 90 % and 50 % of its paths went), its median dashed, the actual line drawn as far as it
 * goes. The x axis is a count or a measure, not a time (for values over time, `LineChart`). Its places are read
 * by pointer or keyboard, and given to screen readers as a table.
 */
export function FanChart({ data, bands, lines, references = [], markers = [], zero = false, height: ownHeight = 260, formatValue: givenFormatValue, formatTick: givenFormatTick, formatX: givenFormatX, formatXTick, xLabel, details, showLegend = true, animated = true, 'aria-label': name, className, }) {
    const reduce = useReducedMotionConfig();
    const draw = animated && !reduce;
    const height = useRoomyHeight(ownHeight);
    // Its numbers and words in the interface's locale and language, where the application gives none of its own.
    const chartFormat = useChartFormat();
    const formatValue = givenFormatValue ?? chartFormat.format;
    const formatTick = givenFormatTick ?? chartFormat.tick;
    const formatX = givenFormatX ?? chartFormat.format;
    const words = useMessages().chart;
    const [rootRef, width] = useElementWidth(640);
    const wrapRef = useRef(null);
    const [hidden, setHidden] = useState([]);
    const n = data.length;
    const places = data.map((point) => point.x);
    const [active, setActive] = useReadPlace(places);
    const group = useContext(ChartGroupContext);
    useDismissOutside(group?.box ?? wrapRef, active !== null, useCallback(() => setActive(null), [setActive]));
    const lineColours = seriesColours(lines.map((line) => line.color));
    const shownLines = lines.map((line, index) => ({ ...line, color: lineColours[index] })).filter((line) => !hidden.includes(line.key));
    const shownBands = bands.map((band) => ({ ...band, color: band.color ?? MUTED_COLOUR })).filter((band) => !hidden.includes(band.label));
    const keys = [...shownLines.map((line) => line.key), ...shownBands.flatMap((band) => [band.lower, band.upper])];
    const values = keys.flatMap((key) => data.map((point) => valueOf(point, key))).filter((value) => value !== null);
    const limits = references.map((reference) => reference.value);
    const domain = niceDomain(Math.min(...values, ...limits), Math.max(...values, ...limits), 4, zero);
    const tickText = domain.ticks.map(formatTick);
    const xTickText = formatXTick ?? formatX;
    const M = {
        top: 14,
        right: 12,
        bottom: xLabel ? 40 : 24,
        left: Math.ceil(Math.max(...tickText.map((text) => text.length)) * 6.4) + 12,
    };
    const iw = Math.max(10, width - M.left - M.right);
    const ih = height - M.top - M.bottom;
    const [xMin, xMax] = n === 0 ? [0, 0] : [places[0], places[n - 1]];
    // What is drawn: its places, its scale, its lines and the edges of its bands, a part for each piece their gaps leave.
    const [scaleX, scaleY] = [scaleOver(xMin, xMax), scaleOver(domain.max, domain.min)];
    const drawnLines = shownLines.map((line) => ({
        ...line,
        parts: segments(data.map((point) => {
            const value = valueOf(point, line.key);
            return value === null ? null : [point.x, value];
        })),
    }));
    const edges = shownBands.flatMap((band) => {
        const { lower, upper } = edgesOf(data, band);
        return [[edgeName(band, 'lower'), lower], [edgeName(band, 'upper'), upper]];
    });
    const drawing = {
        moments: places,
        left: M.left,
        x: scaleX,
        y: scaleY,
        base: 1,
        lines: Object.fromEntries([
            ...drawnLines.map((line) => [line.key, lineOf(line.parts, scaleX, scaleY)]),
            ...edges.map(([edge, parts]) => [edge, lineOf(parts, scaleX, scaleY)]),
        ]),
        straight: new Set(edges.map(([edge]) => edge)),
    };
    // New data glides in: everything drawn below stands where *at*, the drawing on its way, has it.
    const chart = useChartGlide(drawing, { width, height: ih, top: M.top, right: M.right }, { empty: n === 0, still: !draw });
    const played = usePlayed(chart, shownLines.map((line) => line.key), places);
    if (n === 0)
        return _jsx("p", { className: "py-10 text-center text-sm text-muted-foreground", children: words.noData });
    const axis = xTicks(xMin, xMax, Math.max(2, Math.floor(iw / 80)));
    const detailsOf = (index) => details?.(data[index], index) ?? [];
    const pick = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const at = xMin + ((event.clientX - box.left) / Math.max(1, box.width)) * (xMax - xMin);
        setActive(nearestOf(places, at));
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
        // Nothing read: Escape is left to what is around the chart (a dialog, a panel made large).
        if (!go || (event.key === 'Escape' && active === null))
            return;
        event.preventDefault();
        setActive(go);
    };
    const legendItems = [
        ...lines.map((line, index) => ({ id: line.key, label: line.label, color: lineColours[index], shape: line.dashed ? 'dashed' : 'line' })),
        ...bands.map((band) => ({ id: band.label, label: band.label, color: band.color ?? MUTED_COLOUR, shape: 'square' })),
    ];
    const toggle = (index) => {
        const id = legendItems[index].id;
        setHidden((now) => (now.includes(id) ? now.filter((each) => each !== id) : legendItems.length - now.length > 1 ? [...now, id] : now));
    };
    const activeValues = active === null
        ? []
        : keys.map((key) => valueOf(data[active], key)).filter((value) => value !== null);
    const activeTop = activeValues.length ? Math.min(...activeValues.map((value) => chart.y(value))) : M.top;
    return (_jsxs("div", { ref: rootRef, className: cn('w-full contain-inline-size', className), children: [_jsxs("div", { ref: wrapRef, className: "relative", style: { height }, children: [_jsxs("svg", { width: width, height: height, role: "img", "aria-label": name ?? words.fanChartName(lines.map((line) => line.label)), tabIndex: 0, onKeyDown: onKeyDown, onBlur: () => setActive(null), className: "block touch-pan-y overflow-visible rounded-lg", children: [_jsx(ValueAxis, { chart: chart, ticks: domain.ticks, texts: tickText }), _jsx(PlaceAxis, { chart: chart, ticks: axis, y: M.top + ih + 16, say: xTickText }), xLabel && (_jsx("text", { x: M.left + iw / 2, y: height - 4, textAnchor: "middle", className: "fill-muted-foreground text-[11px]", children: xLabel })), _jsxs(PlayedPlot, { chart: chart, played: played, children: [_jsx(InPlot, { chart: chart, children: shownBands.map((band) => drawing.lines[edgeName(band, 'upper')].map((_, index) => (_jsx(motion.path, { "data-band": band.label, ...chart.drawn(`band:${band.label}:${index}`, (at) => ({
                                                d: outline(at.lines[edgeName(band, 'upper')][index], at.lines[edgeName(band, 'lower')][index], chart.plotOf(at), at.gliding),
                                            })), fill: band.color, fillOpacity: 0.18, stroke: "none", initial: draw ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: motionTransitions.easeSoft }, `${band.label}-${index}`)))) }), _jsx(Markers, { chart: chart, markers: markers.map((marker) => ({ at: marker.x, label: marker.label })) }), _jsx(InPlot, { chart: chart, children: drawnLines.map((line) => line.parts.map((part, index) => part.length === 1 ? (_jsx("circle", { ...chart.drawn(`point:${line.key}:${index}`, (at) => chart.point(line.key, ...part[0], at)), r: 2.5, fill: line.color }, `${line.key}-${index}`)) : (_jsx(motion.path, { "data-line": line.key, ...chart.drawn(`line:${line.key}:${index}`, (at) => ({ d: curveOf(at.lines[line.key][index], at, chart.plotOf(at)) })), fill: "none", stroke: line.color, strokeWidth: line.dashed ? 1.5 : 2, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: line.dashed ? '5 4' : undefined, 
                                            // A dashed line fades in: drawing it in would undo its dashes.
                                            initial: draw ? (line.dashed ? { opacity: 0 } : { pathLength: 0 }) : false, animate: line.dashed ? { opacity: 1 } : { pathLength: 1 }, transition: motionTransitions.easeSoft }, `${line.key}-${index}`)))) })] }), _jsx(Limits, { chart: chart, limits: references }), _jsx(PlayedMoment, { chart: chart, played: played, lines: shownLines }), _jsx(ReadMoment, { chart: chart, moment: active === null ? null : places[active], points: shownLines.flatMap((line) => {
                                    const value = active === null ? null : valueOf(data[active], line.key);
                                    return value === null ? [] : [{ key: line.key, color: line.color, value }];
                                }) }), _jsx("rect", { x: M.left, y: M.top, width: iw, height: ih, fill: "transparent", onPointerMove: pick, onPointerDown: pick, onPointerLeave: (event) => event.pointerType === 'mouse' && setActive(null) })] }), _jsx(Tooltip, { pos: active === null ? null : { x: chart.x(places[active]), y: activeTop }, boundsWidth: width, children: active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1.5 font-medium tabular-nums text-foreground", children: formatX(places[active]) }), _jsxs("ul", { className: "space-y-1", children: [shownLines.map((line) => {
                                            const value = valueOf(data[active], line.key);
                                            return (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsxs("span", { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx("span", { "aria-hidden": true, className: "inline-block size-2 rounded-full", style: { background: line.color } }), line.label] }), _jsx("span", { className: "tabular-nums text-foreground", children: value === null ? '—' : formatValue(value) })] }, line.key));
                                        }), shownBands.map((band) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsxs("span", { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx("span", { "aria-hidden": true, className: "inline-block size-2 rounded-[3px] opacity-60", style: { background: band.color } }), band.label] }), _jsx("span", { className: "tabular-nums text-foreground", children: bandText(data[active], band, formatValue, words.bandRange) })] }, band.label)))] }), detailsOf(active).length > 0 && (_jsx("ul", { className: "mt-1.5 space-y-1 border-t border-border pt-1.5", children: detailsOf(active).map((detail) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "text-muted-foreground", children: detail.label }), _jsx("span", { className: "tabular-nums text-foreground", children: detail.value })] }, detail.label))) }))] })) })] }), showLegend && legendItems.length > 1 && (_jsx(ChartLegend, { label: words.seriesLegend, className: "mt-3", items: legendItems.map((item) => ({ label: item.label, color: item.color, shape: item.shape, shown: !hidden.includes(item.id) })), onToggle: toggle })), _jsx("div", { className: "sr-only", children: _jsxs("table", { children: [_jsx("caption", { children: name ?? words.tableCaption }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: xLabel ?? words.placeColumn }), lines.map((line) => (_jsx("th", { scope: "col", children: line.label }, line.key))), bands.map((band) => (_jsx("th", { scope: "col", children: band.label }, band.label))), details && _jsx("th", { scope: "col", children: words.detailsColumn })] }) }), _jsx("tbody", { children: _jsx(Rows, { data: data, lines: lines, bands: bands, details: details, formatX: formatX, formatValue: formatValue }) })] }) })] }));
}
