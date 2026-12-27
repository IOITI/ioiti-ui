import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// What the charts draw alike, each part where the drawing on its way has it (src/lib/chart-glide.ts).
import { AnimatePresence, motion } from 'framer-motion';
import { useId, useLayoutEffect, useRef } from 'react';
import { AXIS_COLOUR, GRID_COLOUR } from '../lib/chart-colours.js';
import { placeOn } from '../lib/chart-frame.js';
import { PLAYED, TO_COME } from '../lib/chart-played.js';
import { isMotionReduced } from '../lib/motion.js';
import { timing } from '../lib/motion-timing.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { METER_COLOUR } from './meter-tones.js';
/** The words of the axes. */
const TICK = 'fill-muted-foreground text-[11px] tabular-nums';
const WORD = 'fill-muted-foreground text-[11px]';
/** The marks of an axis: those new data brings fade in as those it leaves fade out, all of them gliding meanwhile. */
export function Marks({ still, marks }) {
    const drawn = marks.map(({ key, mark }) => (_jsx(motion.g, { initial: still ? false : { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeSoft, children: mark }, key)));
    // One that has faded out changes no layout: the others are not drawn again for it, in the middle of a glide.
    return still ? (drawn) : (_jsx(AnimatePresence, { initial: false, presenceAffectsLayout: false, children: drawn }));
}
/** The value axis: its lines across the plot, zero's the darkest, each with its value. */
export function ValueAxis({ chart, ticks, texts }) {
    return (_jsx(Marks, { still: chart.still, marks: ticks.map((tick, index) => ({
            key: tick,
            mark: (_jsxs(_Fragment, { children: [_jsx("line", { ...chart.drawn(`grid:${tick}`, (at) => ({ x1: at.left, y1: chart.y(tick, at), y2: chart.y(tick, at), ...chart.seen(placeOn(at.y, tick), at) })), x2: chart.width - chart.right, stroke: tick === 0 ? AXIS_COLOUR : GRID_COLOUR }), _jsx("text", { ...chart.drawn(`value:${tick}`, (at) => ({ x: at.left - 8, y: chart.y(tick, at), ...chart.seen(placeOn(at.y, tick), at) })), textAnchor: "end", dominantBaseline: "middle", className: TICK, children: texts[index] })] })),
        })) }));
}
/** The words along the other axis, `y` pixels from the chart's top. A `scale` tells its moments from another's, of other words. */
export function PlaceAxis({ chart, ticks, scale = '', y, say }) {
    return (_jsx(Marks, { still: chart.still, marks: ticks.map((tick) => ({
            key: `${scale} ${tick}`,
            mark: (_jsx("text", { ...chart.drawn(`place:${scale}:${tick}`, (at) => ({ x: chart.x(tick, at), ...chart.seen(placeOn(at.x, tick), at) })), y: y, textAnchor: "middle", className: TICK, children: say(tick) })),
        })) }));
}
/** Moments marked across the plot, each named at its top. */
export function Markers({ chart, markers }) {
    return markers.map((marker) => {
        const name = `${marker.label}-${marker.at}`;
        return (_jsxs("g", { ...chart.drawn(`marker:${name}`, (at) => chart.seen(placeOn(at.x, marker.at), at)), children: [_jsx("line", { ...chart.drawn(`marker-line:${name}`, (at) => ({ x1: chart.x(marker.at, at), x2: chart.x(marker.at, at) })), y1: chart.top, y2: chart.top + chart.height, stroke: AXIS_COLOUR, strokeDasharray: "3 3" }), _jsx("text", { ...chart.drawn(`marker-name:${name}`, (at) => ({ x: chart.x(marker.at, at) + 4 })), y: chart.top + 2, dominantBaseline: "hanging", className: WORD, children: marker.label })] }, name));
    });
}
/** Lines across the plot at a value (a limit, a target), each in its tone, named at their end. */
export function Limits({ chart, limits }) {
    return limits.map(({ value, label, tone = 'neutral' }) => {
        const name = `${value}-${label ?? ''}`;
        return (_jsxs("g", { children: [_jsx("line", { ...chart.drawn(`limit:${name}`, (at) => ({ x1: at.left, y1: chart.y(value, at), y2: chart.y(value, at) })), x2: chart.width - chart.right, stroke: METER_COLOUR[tone], strokeDasharray: "6 4", strokeWidth: 1.25 }), label && (_jsx("text", { ...chart.drawn(`limit-name:${name}`, (at) => ({ y: chart.y(value, at) - 4 })), x: chart.width - chart.right, textAnchor: "end", className: WORD, children: label }))] }, name));
    });
}
/**
 * The lines, the bands, the bars: on their way, cut at the edges of the plot, but for the width of a stroke, and at the top
 * of the chart, which a value above the old scale would pass, over what is above it on the page.
 */
export function InPlot({ chart, children }) {
    const clip = useId();
    return (_jsxs(_Fragment, { children: [(!chart.still || chart.cut) && (_jsx("clipPath", { id: clip, children: _jsx("rect", { ...chart.drawn(`clip:${clip}`, (at) => ({ x: at.left - 1, width: chart.roomOf(at) + 2 })), y: 0, height: chart.top + chart.height + 2 }) })), _jsx("g", { ...chart.drawn(`plot:${clip}`, (at) => ({ clipPath: at.gliding || at.cut ? `url(#${clip})` : undefined })), children: children })] }));
}
/** What has a past and a future in the plot: while it is played to a moment (Playback), what is to come is faint. */
export function PlayedPlot({ chart, played, children }) {
    const mask = useId();
    const height = chart.top + chart.height + 2;
    return (_jsxs(_Fragment, { children: [played.on && (_jsxs("mask", { id: mask, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: chart.width, height: height, children: [_jsx(motion.rect, { width: chart.width, height: height, fill: "white", initial: { opacity: 1 }, animate: { opacity: TO_COME }, transition: motionTransitions.easeFast }), _jsx("rect", { ...chart.drawn(PLAYED.past, played.past), height: height, fill: "white" })] })), _jsx("g", { mask: played.on ? `url(#${mask})` : undefined, children: children })] }));
}
/** The moment a chart is played to: a line across the plot, and a dot that goes along each of its lines. */
export function PlayedMoment({ chart, played, lines }) {
    if (!played.on)
        return null;
    return (_jsxs("g", { children: [_jsx("line", { ...chart.drawn(PLAYED.moment, played.moment), y1: chart.top, y2: chart.top + chart.height, stroke: "var(--foreground)", strokeOpacity: 0.5 }), lines.map((line) => (_jsx("circle", { ...chart.drawn(PLAYED.point(line.key), (at) => played.point(line.key, at)), r: 3.5, fill: line.color, className: "stroke-surface", strokeWidth: 1.5 }, line.key)))] }));
}
/**
 * The moment that is read: a line across the plot, and a dot on each line there. It goes from a moment to the next as the
 * chart's tooltip does, and fades with it once nothing is read (`null`).
 */
export function ReadMoment({ moment, ...read }) {
    return (_jsx(AnimatePresence, { initial: false, children: moment !== null && (_jsx(motion.g, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeFast, children: _jsx(Read, { moment: moment, ...read }) }, "read")) }));
}
const FOLLOWS = timing(motionTransitions.easeFast);
function Read({ chart, moment, points }) {
    const marks = useRef(null);
    const last = useRef(null);
    const x = chart.x(moment);
    useLayoutEffect(() => {
        const before = last.current;
        const places = new Map([['', [x, 0]], ...points.map((point) => [point.key, [x, chart.y(point.value)]])]);
        last.current = { moment, places };
        // What new data moves is moved by the chart's own glide.
        if (!before || before.moment === moment || chart.still || isMotionReduced())
            return;
        for (const mark of marks.current?.children ?? []) {
            const [was, is] = [before.places.get(mark.getAttribute('data-read') ?? ''), places.get(mark.getAttribute('data-read') ?? '')];
            if (!was || !is || typeof mark.animate !== 'function')
                continue;
            // Added to the way it is on: sent further before it is there, it goes on from where it is seen.
            mark.animate([{ transform: `translate(${was[0] - is[0]}px, ${was[1] - is[1]}px)` }, { transform: 'translate(0, 0)' }], { ...FOLLOWS, composite: 'add' });
        }
    });
    return (_jsxs("g", { ref: marks, children: [_jsx("line", { "data-read": "", ...chart.drawn('read', (at) => ({ x1: chart.x(moment, at), x2: chart.x(moment, at) })), y1: chart.top, y2: chart.top + chart.height, stroke: AXIS_COLOUR }), points.map((point) => (_jsx("circle", { "data-read": point.key, ...chart.drawn(`read:${point.key}`, (at) => chart.point(point.key, moment, point.value, at)), r: 3.5, fill: point.color, className: "stroke-surface", strokeWidth: 1.5 }, point.key)))] }));
}
