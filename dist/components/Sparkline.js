import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useReducedMotionConfig } from 'framer-motion';
import { useId } from 'react';
import { levelOf, sameBars, trendBarsGlide } from '../lib/bars-frame.js';
import { NEGATIVE_COLOUR, POSITIVE_COLOUR, SERIES_COLOUR } from '../lib/chart-colours.js';
import { areaOf, curveOf, endInSight, sameFrame, scaleOver, trendFrame, trendGlide } from '../lib/chart-frame.js';
import { toneOf } from '../lib/format.js';
import { useGlide } from '../lib/glide.js';
import { cn } from '../lib/utils.js';
import { useFormat, useMessages } from './locale-context.js';
/** Its size where it fits; narrower where it does not (a tile on a phone), its height with it: never past its box. */
const FIT = 'block h-auto max-w-full';
const COLOUR = { positive: POSITIVE_COLOUR, negative: NEGATIVE_COLOUR, neutral: SERIES_COLOUR };
/** The room around what it draws, in pixels. */
const PAD = 2;
/**
 * A small line or bars, without axes, for the trend of a figure: in a KpiTile, in a table's cell. They move along as a
 * value comes. For a chart that is read, `LineChart` or `BarChart`.
 */
export function Sparkline({ values, variant = 'line', tone = 'auto', width = 96, height = 24, label, format: givenFormat, className, }) {
    // Its values and words in the interface's locale and language.
    const { formatNumber } = useFormat();
    const words = useMessages().chart;
    const format = givenFormat ?? ((value) => formatNumber(value, Number.isInteger(value) ? 0 : 2));
    const finite = values.filter((value) => Number.isFinite(value));
    if (finite.length === 0)
        return null;
    const first = finite[0];
    const last = finite[finite.length - 1];
    const summary = words.sparklineSummary({
        first: format(first),
        last: format(last),
        high: format(Math.max(...finite)),
        low: format(Math.min(...finite)),
    });
    const props = {
        values: finite,
        // The direction of a line, the sign of a bar.
        colourOf: (value) => COLOUR[tone === 'auto' ? toneOf(value) : tone],
        width,
        height,
        name: label ? words.namedValue({ name: label, value: summary }) : summary,
        className,
    };
    return variant === 'bars' ? _jsx(Bars, { ...props }) : _jsx(Trend, { ...props });
}
/** Bars from zero, which is on the scale even when every value is above it: they move along as a value comes. */
function Bars({ values, colourOf, width, height, name, className }) {
    const still = useReducedMotionConfig() ?? false;
    const top = Math.max(...values, 0);
    const bottom = Math.min(...values, 0);
    const span = top - bottom || 1;
    const slot = width / values.length;
    const bar = Math.max(1, slot * 0.7);
    const level = (value) => PAD + ((top - value) / span) * (height - PAD * 2);
    const drawing = {
        values,
        left: 0,
        top: PAD,
        right: width,
        bottom: height - PAD,
        y: scaleOver(top, top - span),
        step: slot,
        categories: new Map(values.map((value, index) => {
            const y = level(Math.max(value, 0));
            const side = {
                x: index * slot + (slot - bar) / 2,
                y: Math.min(y, level(0)),
                width: bar,
                height: Math.max(level(Math.min(value, 0)) - y, value === 0 ? 0 : 1),
            };
            return [String(index), { middle: (index + 0.5) * slot, bars: { value: { ...side, top: 0, bottom: 0 } } }];
        })),
    };
    const drawn = useGlide(drawing, { same: sameBars, between: trendBarsGlide, still });
    // Those that have left have no bar of their own: they go out together, the gains and the losses each in their colour.
    const gone = (at, gains) => [...at.categories]
        .filter(([place]) => at.gliding && !(Number(place) in values))
        .map(([, { bars }]) => bars.value)
        .filter((each) => each.y < levelOf(at, 0) === gains)
        .map((each) => `M${each.x} ${each.y}h${each.width}v${each.height}h${-each.width}Z`)
        .join('') || undefined;
    return (_jsxs("svg", { role: "img", "aria-label": name, width: width, height: height, viewBox: `0 0 ${width} ${height}`, className: cn(FIT, className), children: [!still && (_jsxs(_Fragment, { children: [_jsx("path", { ...drawn('gains-gone', (at) => ({ d: gone(at, true) })), fill: colourOf(1) }), _jsx("path", { ...drawn('losses-gone', (at) => ({ d: gone(at, false) })), fill: colourOf(-1) })] })), values.map((value, index) => (_jsx("rect", { ...drawn(`bar:${index}`, (at) => {
                    const { x, y, width: wide, height: high } = at.categories.get(String(index)).bars.value;
                    return { x, y, width: wide, height: high };
                }), rx: Math.min(1.5, bar / 2), fill: colourOf(value) }, index)))] }));
}
/** A line, what is under it faint, its last point marked: all of it glides on as values come. */
function Trend({ values, colourOf, width, height, name, className }) {
    const gradient = useId();
    const still = useReducedMotionConfig() ?? false;
    const [high, low] = [Math.max(...values), Math.min(...values)];
    const room = height - PAD * 2;
    const plot = { x: (place) => PAD + place * (width - PAD * 2), y: (place) => PAD + place * room };
    // A flat line stands at the top; what is under a line goes down to the very edge.
    const drawing = trendFrame(values, scaleOver(high, high === low ? high - 1 : low), 1 + PAD / room);
    const drawn = useGlide(drawing, { same: sameFrame, between: trendGlide, still });
    const line = (at) => at.lines.trend[0];
    const end = (at) => {
        const { x, y } = endInSight(at, 'trend');
        return { cx: plot.x(x), cy: plot.y(y) };
    };
    const colour = colourOf(values[values.length - 1] - values[0]);
    return (_jsxs("svg", { role: "img", "aria-label": name, width: width, height: height, viewBox: `0 0 ${width} ${height}`, className: cn(FIT, className), children: [_jsx("defs", { children: _jsxs("linearGradient", { id: gradient, x1: "0", x2: "0", y1: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: colour, stopOpacity: 0.18 }), _jsx("stop", { offset: "100%", stopColor: colour, stopOpacity: 0 })] }) }), _jsx("path", { ...drawn('area', (at) => ({ d: areaOf(line(at), at, plot) })), fill: `url(#${gradient})` }), _jsx("path", { ...drawn('line', (at) => ({ d: curveOf(line(at), at, plot) })), fill: "none", stroke: colour, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("circle", { ...drawn('end', end), r: 2, fill: colour })] }));
}
