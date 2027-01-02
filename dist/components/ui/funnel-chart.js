"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
import { clamp, cx, Tooltip, 
// ioiti-ui: a stage read only while there is one there; the numbers and percentages in the interface's locale.
useActivePlace, useChartFormat, useDismissOutside, useElementWidth, } from "../../lib/chart-primitives.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
// ioiti-ui: the words in the interface's language.
import { useMessages } from "../locale-context.js";
const F = { text: 22, bar: 30, bridge: 30 };
// ioiti-ui: secondary text at 4.5:1 in both themes (neutral-500 is 4.0:1 on the dark card).
const MUTED = "text-muted-foreground";
// ioiti-ui: the stages take the ramp of theme.css (--chart-funnel-1 to 5, one hue, the first stage the strongest),
// checked in both themes; EasyUI mixed two hues, indigo to teal.
const RAMP = 5;
export function FunnelChart({ stages, formatValue: givenFormatValue, showSummary = true, animated = true, 
// ioiti-ui: its name as ARIA writes it, where EasyUI's said `ariaLabel`.
"aria-label": name, className = "", summaryLabel: givenSummaryLabel, noun: givenNoun, emptyText: givenEmptyText, }) {
    const reduce = useReducedMotionConfig();
    const anim = animated && !reduce;
    // ioiti-ui: the numbers, percentages and words in the interface's locale and language, where the application gives
    // none of its own.
    const chartFormat = useChartFormat();
    const words = useMessages().chart;
    const formatValue = givenFormatValue ?? chartFormat.format;
    const pctText = chartFormat.percent;
    const summaryLabel = givenSummaryLabel ?? words.conversionSummary;
    const noun = givenNoun ?? words.funnelCounted;
    const emptyText = givenEmptyText ?? words.noData;
    const [rootRef, width] = useElementWidth(480);
    const n = stages.length;
    const [active, setActive] = useActivePlace(n);
    // ioiti-ui: whether its stages have come, the last of its chips with them: the pointer and the keys are answered at
    // once from then on, rather than after the wait each part had to come in its turn.
    const [arrived, setArrived] = useState(!anim);
    const coming = anim && !arrived && active === null;
    const wrapRef = useRef(null);
    useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), [setActive]));
    const top = Math.max(1e-9, stages[0]?.value ?? 1);
    const maxV = Math.max(top, ...stages.map((s) => s.value));
    const block = F.text + F.bar + F.bridge;
    const H = n * (F.text + F.bar) + Math.max(0, n - 1) * F.bridge;
    const color = (i) => stages[i].color ?? `var(--chart-funnel-${Math.min(i, RAMP - 1) + 1})`;
    const w = (i) => clamp((width * Math.max(0, stages[i].value)) / maxV, 28, width);
    const bx = (i) => (width - w(i)) / 2;
    const pct = (i) => (stages[i].value / top) * 100;
    const drop = (i) => (stages[i].value > 0 ? (1 - stages[i + 1].value / stages[i].value) * 100 : 0);
    const bridge = (i) => {
        const yb = i * block + F.text + F.bar;
        const l1 = bx(i), r1 = l1 + w(i), l2 = bx(i + 1), r2 = l2 + w(i + 1);
        const m = F.bridge / 2;
        return `M${l1} ${yb}L${r1} ${yb}C${r1} ${yb + m} ${r2} ${yb + m} ${r2} ${yb + F.bridge}L${l2} ${yb + F.bridge}C${l2} ${yb + m} ${l1} ${yb + m} ${l1} ${yb}Z`;
    };
    const summary = useMemo(() => {
        if (n < 2)
            return null;
        let worst = 0;
        for (let i = 0; i < n - 1; i++)
            if (drop(i) > drop(worst))
                worst = i;
        return { conv: pct(n - 1), worst, dropPct: drop(worst) };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stages]);
    const onKey = (e) => {
        if (e.key === "ArrowDown")
            setActive((a) => clamp((a ?? -1) + 1, 0, n - 1));
        else if (e.key === "ArrowUp")
            setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
        // ioiti-ui: nothing read, it is left to what is around the chart (a dialog, a panel made large).
        else if (e.key === "Escape" && active !== null)
            setActive(null);
        else
            return;
        e.preventDefault();
    };
    if (!n)
        return _jsx("p", { className: `py-10 text-center text-sm ${MUTED}`, children: emptyText });
    // ioiti-ui: the bars move without overshoot (springGentle), and arrive as what arrives does (easeSoft).
    const spring = reduce ? { duration: 0 } : motionTransitions.springGentle;
    const cur = active !== null ? stages[active] : null;
    return (_jsxs("div", { ref: rootRef, className: cx("w-full contain-inline-size", className), children: [showSummary && summary && (_jsxs("div", { className: "mb-4 flex flex-wrap items-baseline gap-x-5 gap-y-1", children: [_jsxs("p", { className: "text-sm text-foreground", children: [_jsx("span", { className: "text-[22px] font-semibold tracking-[-0.03em] tabular-nums", children: pctText(summary.conv) }), " ", _jsx("span", { className: MUTED, children: summaryLabel })] }), _jsxs("p", { className: `text-xs ${MUTED}`, children: [words.biggestDrop, " ", stages[summary.worst].dropLabel ?? `${stages[summary.worst].label} → ${stages[summary.worst + 1].label}`, " ", _jsx("span", { className: "tabular-nums text-negative", children: pctText(-summary.dropPct) })] })] })), _jsxs("div", { ref: wrapRef, className: "relative", style: { height: H }, children: [_jsxs("svg", { width: width, height: H, role: "img", "aria-label": name ?? words.funnelChartName({ count: n, first: stages[0].label, last: stages[n - 1].label }), tabIndex: 0, onKeyDown: onKey, onBlur: () => setActive(null), 
                        // ioiti-ui: the global focus ring (EasyUI's outline-none and its own ring are gone).
                        className: "block touch-pan-y overflow-visible rounded-lg", children: [_jsx("defs", { children: stages.slice(0, -1).map((_, i) => (_jsxs("linearGradient", { id: `fg-${i}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0", style: { stopColor: color(i), stopOpacity: 0.34 } }), _jsx("stop", { offset: "1", style: { stopColor: color(i + 1), stopOpacity: 0.08 } })] }, i))) }), stages.slice(0, -1).map((_, i) => (_jsx(motion.path, { fill: `url(#fg-${i})`, initial: anim ? { opacity: 0, d: bridge(i) } : false, animate: { opacity: active === null ? 1 : active === i ? 1 : 0.35, d: bridge(i) }, transition: coming ? { opacity: { ...motionTransitions.easeSoft, delay: 0.3 + i * 0.1 }, d: spring } : { d: spring, opacity: motionTransitions.easeFast } }, i))), stages.map((s, i) => {
                                const y = i * block;
                                const dim = active !== null && active !== i;
                                return (_jsxs("g", { className: "transition-opacity", style: { opacity: dim ? 0.5 : 1 }, children: [_jsx("text", { x: 0, y: y + 14, className: cx("text-xs", active === i ? "fill-foreground" : "fill-muted-foreground"), children: s.label }), _jsxs("text", { x: width, y: y + 14, textAnchor: "end", className: "fill-foreground text-xs tabular-nums", children: [formatValue(s.value), width >= 300 && _jsxs("tspan", { className: "fill-muted-foreground", children: [" \u00B7 ", pctText(pct(i))] })] }), _jsx(motion.rect, { y: y + F.text, height: F.bar, rx: 9, fill: color(i), initial: anim ? { x: width / 2, width: 0 } : false, animate: { x: bx(i), width: w(i) }, transition: coming ? { ...motionTransitions.easeSoft, delay: i * 0.09 } : spring })] }, i));
                            }), stages.slice(0, -1).map((_, i) => {
                                const yc = i * block + F.text + F.bar + F.bridge / 2;
                                const hot = active === i;
                                return (_jsxs(motion.g, { initial: anim ? { opacity: 0 } : false, animate: { opacity: active === null || hot ? 1 : 0.4 }, transition: coming ? { ...motionTransitions.easeSoft, delay: 0.6 + i * 0.1 } : motionTransitions.easeFast, onAnimationComplete: i === n - 2 ? () => setArrived(true) : undefined, children: [_jsx("rect", { x: width / 2 - 28, y: yc - 10, width: 56, height: 20, rx: 10, className: cx("fill-surface", hot ? "stroke-negative/30" : "stroke-border") }), _jsx("text", { x: width / 2, y: yc, textAnchor: "middle", dominantBaseline: "central", className: cx("text-[11px] tabular-nums", hot ? "fill-negative" : "fill-muted-foreground"), children: drop(i) === 0 ? chartFormat.share(0) : pctText(-drop(i)) })] }, i));
                            }), stages.map((_, i) => (_jsx("rect", { x: 0, y: i * block, width: width, height: i === n - 1 ? F.text + F.bar : block, fill: "transparent", onPointerEnter: () => setActive(i), onPointerDown: () => setActive(i), onPointerLeave: (e) => e.pointerType === "mouse" && setActive(null) }, i)))] }), _jsx(Tooltip, { pos: active === null ? null : { x: width / 2, y: active * block + F.text }, boundsWidth: width, children: cur && active !== null && (_jsxs(_Fragment, { children: [_jsx("p", { className: "mb-1 font-medium text-foreground", children: cur.label }), _jsxs("p", { className: "flex justify-between gap-4", children: [_jsx("span", { className: MUTED, children: noun }), _jsx("span", { className: "tabular-nums text-foreground", children: formatValue(cur.value) })] }), _jsxs("p", { className: "flex justify-between gap-4", children: [_jsx("span", { className: MUTED, children: words.shareOfFirstStage }), _jsx("span", { className: "tabular-nums text-foreground", children: pctText(pct(active)) })] }), active < n - 1 && (_jsxs("p", { className: "mt-1.5 flex justify-between gap-4 border-t border-border pt-1.5", children: [_jsx("span", { className: MUTED, children: cur.dropLabel ?? words.lossToNextStage }), _jsx("span", { className: "tabular-nums text-negative", children: drop(active) === 0 ? words.noLoss : `−${formatValue(cur.value - stages[active + 1].value)} (${pctText(drop(active))})` })] }))] })) })] }), _jsx("div", { className: "sr-only", children: _jsxs("table", { children: [_jsx("caption", { children: name ?? words.funnelTableCaption }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: words.stageColumn }), _jsx("th", { scope: "col", children: noun }), _jsx("th", { scope: "col", children: words.firstStageShareColumn })] }) }), _jsx("tbody", { children: stages.map((s, i) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: s.label }), _jsx("td", { children: formatValue(s.value) }), _jsx("td", { children: pctText(pct(i)) })] }, i))) })] }) })] }));
}
