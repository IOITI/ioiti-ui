"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState, } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "framer-motion";
import { Dot, Tooltip, clamp, cx, muted, 
// ioiti-ui: a place read only while the data has one there; the numbers in the interface's locale.
useActivePlace, useChartFormat, useDismissOutside, useElementWidth, } from "../../lib/chart-primitives.js";
// ioiti-ui: the design's colours for series, gains and losses; an axis that goes below zero.
import { MUTED_COLOUR, NEGATIVE_COLOUR, POSITIVE_COLOUR, SERIES_COLOUR, seriesColours, } from "../../lib/chart-colours.js";
// ioiti-ui: more to say of a category, in the tooltip and the table.
import { detailsText } from "../../lib/chart-details.js";
import { niceDomain } from "../../lib/chart-scale.js";
import { scaleOver } from "../../lib/chart-frame.js";
import { useBarsGlide } from "../../lib/chart-glide.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { useRoomyHeight } from "../../lib/room-to-spare.js";
import { InPlot, Marks, ValueAxis } from "../chart-parts.js";
import { ChartLegend } from "../ChartLegend.js";
// ioiti-ui: the words in the interface's language.
import { useMessages } from "../locale-context.js";
// ioiti-ui: a bar rounded at its far end, its top above zero, its bottom below.
function barPath({ x, y, width: w, height: h, top, bottom }) {
    const t = Math.max(0, Math.min(top, w / 2, h));
    const b = Math.max(0, Math.min(bottom, w / 2, h - t));
    return (`M${x} ${y + h - b}V${y + t}Q${x} ${y} ${x + t} ${y}H${x + w - t}Q${x + w} ${y} ${x + w} ${y + t}` +
        `V${y + h - b}Q${x + w} ${y + h} ${x + w - b} ${y + h}H${x + b}Q${x} ${y + h} ${x} ${y + h - b}Z`);
}
// ioiti-ui: a domain of whole numbers, for counts: the nice one stepped by less than one.
function wholeDomain(min, max) {
    const from = Math.floor(min);
    const to = Math.max(from + 1, Math.ceil(max));
    const ticks = [];
    for (let tick = from; tick <= to; tick += 1)
        ticks.push(tick);
    return { min: from, max: to, step: 1, ticks };
}
// ioiti-ui: bars grow from zero as what arrives does (easeSoft), one category a moment after the other, the
// stagger capped; a change of the data or of the variant then glides (src/lib/bars-frame.ts).
const STAGGER = 0.03;
const STAGGER_CAP = 0.3;
export function BarChart({ data, series, variant = "grouped", colorBy = "series", 
// ioiti-ui: taller in a panel made large (useRoomyHeight).
height: ownHeight = 260, formatValue: givenFormatValue, formatTick: givenFormatTick, formatTitle, details, tickAt, integer = false, marked, showLegend = true, animated = true, 
// ioiti-ui: its name as ARIA writes it, where EasyUI's said `ariaLabel`.
"aria-label": name, className = "", }) {
    // ioiti-ui: reduced as the system asks or IoitiProvider's reducedMotion says.
    const reduce = useReducedMotionConfig();
    const anim = animated && !reduce;
    const height = useRoomyHeight(ownHeight);
    // ioiti-ui: the numbers and words in the interface's locale and language, where the application gives none.
    const chartFormat = useChartFormat();
    const formatValue = givenFormatValue ?? chartFormat.format;
    const formatTick = givenFormatTick ?? chartFormat.tick;
    const words = useMessages().chart;
    const [rootRef, width] = useElementWidth(640);
    const [hidden, setHidden] = useState([]);
    const n = data.length;
    const [active, setActive] = useActivePlace(n);
    const [entered, setEntered] = useState(!anim);
    const wrapRef = useRef(null);
    useEffect(() => {
        if (!anim)
            return;
        const t = setTimeout(() => setEntered(true), ((motionTransitions.easeSoft.duration ?? 0.32) + STAGGER_CAP + 0.1) * 1000);
        return () => clearTimeout(t);
    }, [anim]);
    useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), [setActive]));
    const colors = seriesColours(series.map((s) => s.color));
    const visible = series.map((s, i) => ({ ...s, color: colors[i], i })).filter((s) => !hidden.includes(s.key));
    const stacked = variant === "stacked";
    // ioiti-ui: a value keeps its sign: a loss is drawn below zero.
    const val = (d, k) => {
        const v = d[k];
        return typeof v === "number" && isFinite(v) ? v : 0;
    };
    // ioiti-ui: a value said, or a dash where there is none.
    const said = (d, k) => {
        const v = d[k];
        return typeof v === "number" && isFinite(v) ? formatValue(v) : "—";
    };
    // ioiti-ui: stacked by sign: gains piled up from zero, losses down from it.
    const sums = (d) => visible.reduce((s, x) => {
        const v = val(d, x.key);
        return v >= 0 ? { up: s.up + v, down: s.down } : { up: s.up, down: s.down + v };
    }, { up: 0, down: 0 });
    const extent = data.map((d) => {
        if (stacked)
            return sums(d);
        const values = visible.map((x) => val(d, x.key));
        return { up: Math.max(0, ...values), down: Math.min(0, ...values) };
    });
    const nice = niceDomain(Math.min(0, ...extent.map((e) => e.down)), Math.max(0, ...extent.map((e) => e.up)), 4);
    // ioiti-ui: counts step by one at least.
    const domain = integer && nice.step < 1 ? wholeDomain(nice.min, nice.max) : nice;
    const ticks = domain.ticks;
    const tickText = ticks.map(formatTick);
    // ioiti-ui: room above the plot for the marked category's name.
    const M = { top: marked ? 22 : 8, right: 6, bottom: 26, left: Math.ceil(Math.max(...tickText.map((s) => s.length)) * 6.4) + 10 };
    const iw = Math.max(10, width - M.left - M.right);
    const ih = height - M.top - M.bottom;
    const y = (v) => M.top + ((domain.max - v) / (domain.max - domain.min)) * ih;
    const zero = y(0);
    const stepX = iw / Math.max(1, n);
    const k = Math.max(1, visible.length);
    const gapIn = 3;
    const barW = stacked ? clamp(stepX * 0.62, 4, 46) : clamp((stepX * 0.74 - gapIn * (k - 1)) / k, 3, 34);
    const groupW = stacked ? barW : barW * k + gapIn * (k - 1);
    const labelEvery = Math.max(1, Math.ceil((Math.max(...data.map((d) => d.label.length), 1) * 6.4 + 14) / stepX));
    const radius = Math.min(6, barW / 2);
    // ioiti-ui: a sign's colour; else, with a category marked, the series colour for it and grey for the others.
    const setApart = marked !== undefined && series.length === 1;
    const fillOf = (si, v, i) => colorBy === "sign"
        ? v >= 0
            ? POSITIVE_COLOUR
            : NEGATIVE_COLOUR
        : setApart
            ? i === marked.index
                ? SERIES_COLOUR
                : MUTED_COLOUR
            : colors[si];
    const titleOf = (i) => (formatTitle ? formatTitle(data[i], i) : data[i].label);
    const detailsOf = (i) => details?.(data[i], i) ?? [];
    // Geometry of every bar (hidden series collapse onto their group's centre, on the zero line)
    const groupTop = (i) => Math.min(y(extent[i].up), zero);
    // ioiti-ui: each bar as its sides, for the glide to move them.
    const bar = (x, top, w, h, rTop, rBottom) => ({
        x,
        y: top,
        width: w,
        height: h,
        top: rTop,
        bottom: rBottom,
    });
    const bars = data.map((d, i) => {
        const centre = M.left + stepX * i + stepX / 2;
        let up = 0;
        let down = 0;
        const topSeries = [...visible].reverse().find((x) => val(d, x.key) > 0);
        const bottomSeries = [...visible].reverse().find((x) => val(d, x.key) < 0);
        return series.map((s, si) => {
            const vi = visible.findIndex((x) => x.key === s.key);
            const v = val(d, s.key);
            if (vi < 0)
                return { s, si, v, bar: bar(centre, zero, 0, 0, 0, 0), opacity: 0 };
            if (stacked) {
                if (v >= 0) {
                    const y1 = y(up + v);
                    const h = Math.max(0, y(up) - y1 - (up > 0 && v > 0 ? 1.5 : 0));
                    up += v;
                    return { s, si, v, bar: bar(centre - barW / 2, y1, barW, h, topSeries?.key === s.key ? radius : 0, 0), opacity: 1 };
                }
                const y0 = y(down) + (down < 0 ? 1.5 : 0);
                const h = Math.max(0, y(down + v) - y0);
                down += v;
                return { s, si, v, bar: bar(centre - barW / 2, y0, barW, h, 0, bottomSeries?.key === s.key ? radius : 0), opacity: 1 };
            }
            const bx = centre - groupW / 2 + vi * (barW + gapIn);
            const h = Math.abs(y(v) - zero);
            return v >= 0
                ? { s, si, v, bar: bar(bx, zero - h, barW, h, radius, 0), opacity: 1 }
                : { s, si, v, bar: bar(bx, zero, barW, h, 0, radius), opacity: 1 };
        });
    });
    // ioiti-ui: what is drawn, each category under its label (its place, where two have the same one): new data glides in
    // from there, what is drawn below standing where `at`, the drawing on its way, has it.
    const labels = data.map((d) => d.label);
    const keys = new Set(labels).size === n ? labels.map((label) => `label:${label}`) : labels.map((_, i) => `place:${i}`);
    const drawing = {
        left: M.left,
        top: M.top,
        right: width - M.right,
        bottom: M.top + ih,
        y: scaleOver(domain.max, domain.min),
        step: stepX,
        categories: new Map(bars.map((group, i) => [
            keys[i],
            { middle: M.left + stepX * i + stepX / 2, bars: Object.fromEntries(group.map((each) => [each.s.key, each.bar])) },
        ])),
    };
    const chart = useBarsGlide(drawing, { width, height: ih, top: M.top, right: M.right }, { empty: n === 0, still: Boolean(reduce) });
    const middleOf = (i, at) => at.categories.get(keys[i])?.middle ?? M.left + stepX * i + stepX / 2;
    const move = (e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setActive(clamp(Math.floor((e.clientX - box.left) / stepX), 0, n - 1));
    };
    const onKey = (e) => {
        if (e.key === "ArrowRight")
            setActive((a) => clamp((a ?? -1) + 1, 0, n - 1));
        else if (e.key === "ArrowLeft")
            setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
        else if (e.key === "Home")
            setActive(0);
        else if (e.key === "End")
            setActive(n - 1);
        // ioiti-ui: nothing read, it is left to what is around the chart (a dialog, a panel made large).
        else if (e.key === "Escape" && active !== null)
            setActive(null);
        else
            return;
        e.preventDefault();
    };
    const toggle = (key) => setHidden((h) => (h.includes(key) ? h.filter((x) => x !== key) : visible.length > 1 ? [...h, key] : h));
    // ioiti-ui: the words of the interface's language (the catalogue's `chart`), here and below.
    if (!n)
        return _jsx("p", { className: `py-10 text-center text-sm ${muted}`, children: words.noData });
    const tr = (i, si) => reduce
        ? { duration: 0 }
        : entered
            ? motionTransitions.easeSoft
            : { ...motionTransitions.easeSoft, delay: Math.min(i * STAGGER + si * STAGGER * 0.6, STAGGER_CAP) };
    // ioiti-ui: a category that leaves fades as it goes; one that comes, once the chart is there, fades in as it does.
    const groups = bars.map((group, i) => (_jsx("g", { className: "transition-opacity", style: { opacity: active === null || active === i ? 1 : 0.38 }, children: group.map(({ s, si, v, opacity }) => (_jsx(motion.path, { ...chart.drawn(`bar:${keys[i]}:${s.key}`, (at) => {
                const there = at.categories.get(keys[i])?.bars[s.key];
                return there ? { d: barPath(there) } : {};
            }), fill: fillOf(si, v, i), 
            // Grown from the zero line, wherever in a stack it stands.
            style: { transformBox: "view-box", transformOrigin: `0px ${zero}px` }, initial: anim ? (entered ? { opacity: 0 } : { scaleY: 0, opacity: 0 }) : false, animate: { scaleY: 1, opacity }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: tr(i, si) }, s.key))) }, keys[i])));
    return (_jsxs("div", { ref: rootRef, className: cx("w-full contain-inline-size", className), children: [_jsxs("div", { ref: wrapRef, className: "relative", style: { height }, children: [_jsxs("svg", { width: width, height: height, role: "img", "aria-label": name ?? words.barChartName({ series: series.map((s) => s.label), count: n }), tabIndex: 0, onKeyDown: onKey, onBlur: () => setActive(null), 
                        // ioiti-ui: the focus is the global ring (design.css).
                        className: "block touch-pan-y overflow-visible rounded-lg", children: [_jsx(ValueAxis, { chart: chart, ticks: ticks, texts: tickText }), _jsx(motion.rect, { y: M.top, height: ih, width: stepX, rx: 8, className: "fill-surface-hover", initial: false, animate: { x: M.left + stepX * (active ?? 0), opacity: active === null ? 0 : 1 }, transition: reduce ? { duration: 0 } : { x: motionTransitions.springSnappy, opacity: motionTransitions.easeFast } }), _jsx(InPlot, { chart: chart, children: chart.still ? groups : _jsx(AnimatePresence, { presenceAffectsLayout: false, children: groups }) }), marked && marked.index >= 0 && marked.index < n && (_jsxs("g", { children: [_jsx("line", { ...chart.drawn("marked", (at) => ({ x1: middleOf(marked.index, at), x2: middleOf(marked.index, at) })), y1: M.top, y2: M.top + ih, stroke: SERIES_COLOUR, strokeWidth: 2 }), _jsx("text", { ...chart.drawn("marked name", (at) => ({ x: clamp(middleOf(marked.index, at), at.left + 24, width - M.right - 24) })), y: M.top - 8, textAnchor: "middle", className: "fill-foreground text-[11px]", children: marked.label })] })), _jsx(Marks, { still: chart.still, marks: data.flatMap((d, i) => (tickAt ? tickAt(d, i) : i % labelEvery === 0)
                                    ? [
                                        {
                                            key: keys[i],
                                            mark: (_jsx("text", { ...chart.drawn(`name:${keys[i]}`, (at) => ({
                                                    x: middleOf(i, at),
                                                    ...chart.seen((middleOf(i, at) - at.left) / chart.roomOf(at), at),
                                                })), y: height - 8, textAnchor: "middle", className: cx("text-[11px] tabular-nums", active === i ? "fill-foreground" : "fill-muted-foreground"), children: d.label })),
                                        },
                                    ]
                                    : []) }), _jsx("rect", { x: M.left, y: M.top, width: iw, height: ih, fill: "transparent", onPointerMove: move, onPointerDown: move, onPointerLeave: (e) => e.pointerType === "mouse" && setActive(null) })] }), _jsx(Tooltip, { pos: active === null ? null : { x: M.left + stepX * (active + 0.5), y: groupTop(active) }, boundsWidth: width, children: active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1.5 font-medium tabular-nums text-foreground", children: titleOf(active) }), _jsx("ul", { className: "space-y-1", children: visible.map((s) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsxs("span", { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx(Dot, { color: fillOf(s.i, val(data[active], s.key), active) }), s.label] }), _jsx("span", { className: "tabular-nums text-foreground", children: said(data[active], s.key) })] }, s.key))) }), stacked && visible.length > 1 && (_jsxs("p", { className: "mt-1.5 flex justify-between gap-4 border-t border-border pt-1.5", children: [_jsx("span", { className: "text-muted-foreground", children: words.total }), _jsx("span", { className: "tabular-nums text-foreground", children: formatValue(visible.reduce((s, x) => s + val(data[active], x.key), 0)) })] })), detailsOf(active).length > 0 && (_jsx("ul", { className: "mt-1.5 space-y-1 border-t border-border pt-1.5", children: detailsOf(active).map((detail) => (_jsxs("li", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "text-muted-foreground", children: detail.label }), _jsx("span", { className: "tabular-nums text-foreground", children: detail.value })] }, detail.label))) }))] })) })] }), showLegend && series.length > 1 && (_jsx(ChartLegend
            // ioiti-ui: the interface's language.
            , { 
                // ioiti-ui: the interface's language.
                label: words.seriesLegend, className: "mt-3", items: series.map((s, i) => ({ label: s.label, color: colors[i], shown: !hidden.includes(s.key) })), onToggle: (i) => toggle(series[i].key) })), _jsx("div", { className: "sr-only", children: _jsxs("table", { children: [_jsx("caption", { children: name ?? words.tableCaption }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: words.categoryColumn }), series.map((s) => (_jsx("th", { scope: "col", children: s.label }, s.key))), details && _jsx("th", { scope: "col", children: words.detailsColumn })] }) }), _jsx("tbody", { children: data.map((d, i) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: titleOf(i) }), series.map((s) => (_jsx("td", { children: said(d, s.key) }, s.key))), details && _jsx("td", { children: detailsText(detailsOf(i)) })] }, i))) })] }) })] }));
}
