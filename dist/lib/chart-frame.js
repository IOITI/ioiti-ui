// What a chart of lines draws, and each step from one drawing to the next, for new data to glide in (src/lib/glide.ts
// plays them): its window, its scale and its points move together, each point told by its moment. Everything stands in the
// plot as a fraction of it (0 to 1), whatever its size, and goes straight from where it was drawn to where it will be. Pure.
import { monotonePath, monotoneSlopes } from './dashboard-chart-utils.js';
/** A scale at rest, from one end of the plot to the other; a single value stands in the middle. */
export const scaleOver = (low, high) => low === high ? { low, high, start: 0.5, end: 0.5 } : { low, high, start: 0, end: 1 };
/** Where a scale draws a value. */
export const placeOn = ({ low, high, start, end }, value) => low === high ? start : start + ((value - low) / (high - low)) * (end - start);
/** How far a scale draws two values that are one apart. */
const unitOn = ({ low, high, start, end }) => (low === high ? 0 : (end - start) / (high - low));
/** The value a scale draws at a place. */
export const valueOn = ({ low, high, start, end }, place) => start === end ? low : low + ((place - start) / (end - start)) * (high - low);
/** A line of a drawing at rest, from the parts of its points: each a moment and a value. */
export function lineOf(parts, x, y) {
    return parts.map((part) => {
        const points = part.map(([t, value]) => [placeOn(x, t), placeOn(y, value)]);
        const slopes = monotoneSlopes(points);
        return [points.map(([px, py], index) => ({ at: part[index][0], x: px, y: py, lean: slopes[index] * unitOn(x) }))];
    });
}
export const sameScale = (a, b) => a.low === b.low && a.high === b.high;
const sameLine = (a, b) => a !== undefined &&
    a.length === b.length &&
    b.every((part, at) => {
        const [had, has] = [a[at][0], part[0]];
        return had.length === has.length && has.every((knot, index) => knot.at === had[index].at && knot.y === had[index].y);
    });
const samePlaces = (a, b) => sameScale(a, b) && a.start === b.start && a.end === b.end;
/**
 * Whether two drawings at rest are the same one, whatever arrays they were made of. One that a hand has holds but what is in
 * sight (`shownOver`): it is told by its window and its scale.
 */
export function sameFrame(a, b) {
    if (a.gliding)
        return a.left === b.left && a.base === b.base && samePlaces(a.x, b.x) && samePlaces(a.y, b.y);
    const keys = Object.keys(b.lines);
    return (a.left === b.left &&
        a.base === b.base &&
        sameScale(a.x, b.x) &&
        sameScale(a.y, b.y) &&
        keys.length === Object.keys(a.lines).length &&
        keys.every((key) => sameLine(a.lines[key], b.lines[key])));
}
/** The line where it crosses a place, between two of its points: `null` in a gap and past its ends. */
function crossing(strokes, x, unit, straight) {
    const stroke = strokes.find((each) => x >= each[0].x && x <= each[each.length - 1].x);
    if (!stroke)
        return null;
    let low = 0;
    let high = stroke.length - 1;
    while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (stroke[middle].x <= x)
            low = middle;
        else
            high = middle;
    }
    const [a, b] = [stroke[low], stroke[high]];
    const width = b.x - a.x;
    if (width === 0)
        return a;
    const u = (x - a.x) / width;
    if (straight)
        return { x, y: a.y + (b.y - a.y) * u, lean: 0 };
    // The very cubic drawn between the two (a Bézier whose handles are a third of the way in: `strokePath`), so that a point
    // put on it changes nothing of what is drawn.
    const [from, to] = [(a.lean / unit) * width, (b.lean / unit) * width];
    const [u2, u3] = [u * u, u * u * u];
    const y = (2 * u3 - 3 * u2 + 1) * a.y + (u3 - 2 * u2 + u) * from + (3 * u2 - 2 * u3) * b.y + (u3 - u2) * to;
    const slope = ((6 * u2 - 6 * u) * a.y + (3 * u2 - 4 * u + 1) * from + (6 * u - 6 * u2) * b.y + (3 * u2 - 2 * u) * to) / width;
    return { x, y, lean: slope * unit };
}
/** Where a line of a drawing is at a moment, between two of its points as on them: `null` in a gap and past its ends. */
export const lineAt = (frame, key, moment) => crossing((frame.lines[key] ?? []).flat(), placeOn(frame.x, moment), unitOn(frame.x), frame.straight?.has(key) ?? false);
/** A point where another drawing has its moment and its value. */
function through(knot, from, to) {
    return {
        at: knot.at,
        x: placeOn(to.x, valueOn(from.x, knot.x)),
        y: placeOn(to.y, valueOn(from.y, knot.y)),
        lean: from.y.start === from.y.end ? 0 : (knot.lean / unitOn(from.y)) * unitOn(to.y),
    };
}
/** How near an edge of the plot a line's end is on it. */
const NEAR = 1e-6;
/**
 * Where each point of a line goes, part by part, and those of the drawing before that go with it. One that was there goes
 * from its place to its new one. One that was not starts on the old line, at its moment; past its end, out of sight where
 * that end is the plot's own (the window then moves on to it), else at that end, which it draws out. One that is no more
 * does the same backwards. So the first step draws the old line, and the last the new one, to the pixel.
 */
function pairsOf(key, from, to) {
    const line = to.lines[key];
    const drawn = (from.lines[key] ?? []).flat().filter((stroke) => stroke.length > 0);
    const next = line.map((part) => part[0]);
    if (drawn.length === 0 || next.length === 0)
        return line.map((part) => part.map((stroke) => stroke.map((knot) => [knot, knot])));
    const straight = to.straight?.has(key) ?? false;
    const had = new Map(drawn.flat().map((knot) => [knot.at, knot]));
    const has = new Set(next.flat().map((knot) => knot.at));
    const [first, last] = [drawn[0][0], drawn[drawn.length - 1].slice(-1)[0]];
    const [nextFirst, nextLast] = [next[0][0], next[next.length - 1].slice(-1)[0]];
    const start = (knot) => {
        const there = had.get(knot.at);
        if (there)
            return there;
        const placed = through(knot, to, from);
        const on = crossing(drawn, placed.x, unitOn(from.x), straight);
        if (on)
            return { ...on, at: knot.at };
        if (placed.x > last.x && last.x < 1 - NEAR)
            return { ...last, at: knot.at };
        if (placed.x < first.x && first.x > NEAR)
            return { ...first, at: knot.at };
        return placed;
    };
    const parts = next.map((stroke) => [stroke.map((knot) => [start(knot), knot])]);
    for (const stroke of drawn) {
        const [before, after] = [[], []];
        stroke.forEach((knot, index) => {
            if (has.has(knot.at))
                return;
            const placed = through(knot, from, to);
            const part = next.findIndex((each) => placed.x >= each[0].x && placed.x <= each[each.length - 1].x);
            if (part >= 0) {
                const on = crossing([next[part]], placed.x, unitOn(to.x), straight);
                if (on)
                    parts[part][0].push([knot, { ...on, at: knot.at }]);
            }
            else if (placed.x < nextFirst.x) {
                // Out of sight already, and the one after it too: it draws nothing.
                if ((stroke[index + 1] ?? knot).x <= 0)
                    return;
                before.push([knot, nextFirst.x <= NEAR ? placed : { ...nextFirst, at: knot.at }]);
            }
            else if (placed.x > nextLast.x) {
                if ((stroke[index - 1] ?? knot).x >= 1)
                    return;
                after.push([knot, nextLast.x >= 1 - NEAR ? placed : { ...nextLast, at: knot.at }]);
            }
            // Else in a gap of the new line, where it is no longer known: drawn no more.
        });
        // Joined to the line where the line went on from them; else strokes of their own.
        const ends = stroke[stroke.length - 1];
        if (before.length > 0) {
            if (through(ends, from, to).x >= nextFirst.x - NEAR)
                parts[0][0].push(...before);
            else
                parts[0].push(before);
        }
        if (after.length > 0) {
            if (through(stroke[0], from, to).x <= nextLast.x + NEAR)
                parts[parts.length - 1][0].push(...after);
            else
                parts[parts.length - 1].push(after);
        }
    }
    for (const part of parts)
        part[0].sort((a, b) => a[1].at - b[1].at);
    return parts;
}
export const mix = (from, to, progress) => from + (to - from) * progress;
/** A scale on its way: the new one's values, from where the old one drew them. */
export const scaleBetween = (was, is, progress) => ({
    low: is.low,
    high: is.high,
    start: mix(placeOn(was, is.low), is.start, progress),
    end: mix(placeOn(was, is.high), is.end, progress),
});
/**
 * What a drawing shows of another stretch of its time, as a hand that holds that stretch has it: at rest or on its way, each
 * point goes where its moment does. Only what is in sight is drawn, and the point beyond each edge. The drawing as it is where
 * it has nothing of that stretch.
 */
export function shownOver(frame, from, to) {
    const { moments, x: had } = frame;
    const [low, high] = [Math.max(from, moments[0]), Math.min(to, moments[moments.length - 1])];
    if (!(low < high) || had.start === had.end)
        return frame;
    const x = scaleOver(low, high);
    const start = placeOn(x, valueOn(had, 0));
    const wide = placeOn(x, valueOn(had, 1)) - start;
    const inSight = (stroke) => {
        // The last point before the left edge, the first one past the right one: a stroke all beyond an edge keeps one of its own.
        const last = stroke.length - 1;
        const first = Math.max(0, countUpTo(stroke, -start / wide) - 1);
        const end = Math.min(last, countUpTo(stroke, (1 - start) / wide));
        return stroke.slice(first, end + 1).map((knot) => ({ at: knot.at, x: start + knot.x * wide, y: knot.y, lean: knot.lean }));
    };
    return {
        ...frame,
        x,
        lines: Object.fromEntries(Object.entries(frame.lines).map(([key, line]) => [key, line.map((part) => part.map(inSight))])),
        gliding: true,
        cut: true,
    };
}
/** How many points of a stroke are drawn no further than a place. */
function countUpTo(stroke, place) {
    let low = 0;
    let high = stroke.length;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (stroke[middle].x <= place)
            low = middle + 1;
        else
            high = middle;
    }
    return low;
}
/** Whether a drawing is another chart's: more than half of its moments were not there, or none of its lines. */
function another(from, to) {
    const had = new Set(from.moments);
    const came = to.moments.filter((moment) => !had.has(moment)).length;
    return came * 2 > to.moments.length || !Object.keys(to.lines).some((key) => key in from.lines);
}
/**
 * The most points a chart moves at each frame of a glide: it is drawn at once past them, for no frame to come late. Measured
 * on a processor slowed four times: five charts of 800 points and less, gliding together, keep 48 frames a second.
 */
export const GLIDING_POINTS = 1500;
/**
 * Each step from what is drawn (at rest, or on its way itself) to new data, from 0 to 1; `null` where it is drawn at once:
 * another chart, one of too many points, or one of a single moment.
 */
export function chartGlide(from, to) {
    if (to.x.low === to.x.high || from.x.start === from.x.end || another(from, to))
        return null;
    const keys = Object.keys(to.lines);
    const pairs = keys.map((key) => pairsOf(key, from, to));
    if (pairs.flat(3).length > GLIDING_POINTS)
        return null;
    const point = ([a, b], progress) => ({
        at: b.at,
        x: mix(a.x, b.x, progress),
        y: mix(a.y, b.y, progress),
        lean: mix(a.lean, b.lean, progress),
    });
    return (progress) => ({
        ...to,
        left: mix(from.left, to.left, progress),
        x: scaleBetween(from.x, to.x, progress),
        y: scaleBetween(from.y, to.y, progress),
        base: mix(from.base, to.base, progress),
        lines: Object.fromEntries(keys.map((key, index) => [key, pairs[index].map((part) => part.map((stroke) => stroke.map((pair) => point(pair, progress))))])),
        gliding: true,
    });
}
/** The drawing of a trend, over a scale of its own; `base` is where its area stands. */
export function trendFrame(values, y, base) {
    const moments = values.map((_, index) => index);
    const x = scaleOver(0, Math.max(0, values.length - 1));
    return { values, moments, left: 0, x, y, base, lines: { trend: lineOf(values.length ? [values.map((value, index) => [index, value])] : [], x, y) } };
}
/**
 * How many values have left at the start of a trend for another to follow it: the shift by which most of its values are
 * found again, the smallest of those; `null` where less than half are, a trend of something else.
 */
export function shiftBetween(from, to) {
    let [best, found] = [0, 0];
    // No later shift can find more than what it leaves of the old trend.
    for (let shift = 0; shift < from.length && found < Math.min(to.length, from.length - shift); shift++) {
        const over = Math.min(to.length, from.length - shift);
        let matches = 0;
        for (let index = 0; index < over; index++)
            if (from[index + shift] === to[index])
                matches++;
        if (matches > found)
            [best, found] = [shift, matches];
    }
    return found * 2 < to.length ? null : best;
}
/** Each step from a trend to the one that follows it, as `chartGlide`'s. */
export function trendGlide(from, to) {
    if (from.values.length > GLIDING_POINTS)
        return null;
    const shift = shiftBetween(from.values, to.values);
    if (shift === null)
        return null;
    const step = chartGlide({
        ...from,
        moments: from.moments.map((moment) => moment - shift),
        x: { ...from.x, low: from.x.low - shift, high: from.x.high - shift },
        lines: { trend: from.lines.trend.map((part) => part.map((stroke) => stroke.map((knot) => ({ ...knot, at: knot.at - shift })))) },
    }, to);
    return step && ((progress) => ({ ...step(progress), values: to.values }));
}
/** Where a line ends in sight: at its last point, or where it goes under the edge of the plot. */
export function endInSight(frame, key) {
    const strokes = frame.lines[key].flat();
    const last = strokes[strokes.length - 1].slice(-1)[0];
    return last.x <= 1 ? last : (crossing(strokes, 1, unitOn(frame.x), false) ?? last);
}
/**
 * A length of a drawing on its way, to a tenth of a pixel. Written from whole numbers, which takes a seventh of the time of
 * `toFixed`: writing its curves is most of what a chart does at each frame.
 */
export function tenths(length) {
    const whole = Math.round(Math.abs(length) * 10);
    return `${length < 0 && whole > 0 ? '-' : ''}${Math.floor(whole / 10)}.${whole % 10}`;
}
const pair = (x, y) => `${tenths(x)} ${tenths(y)}`;
/** How near two points are, in pixels, for a straight line between them to be drawn as the curve is. */
const TOUCHING = 2;
/** The point of a line that is of a moment, wherever it is drawn. */
export const knotAt = (line, at) => {
    for (const part of line ?? [])
        for (const stroke of part)
            for (const knot of stroke)
                if (knot.at === at)
                    return knot;
    return undefined;
};
/** A stroke's curve on its way, from its first point to its last: `monotonePath` draws it at rest. */
export function strokePath(stroke, { x: scale }, plot) {
    const unit = unitOn(scale);
    let d = `M${pair(plot.x(stroke[0].x), plot.y(stroke[0].y))}`;
    for (let index = 1; index < stroke.length; index++) {
        const [a, b] = [stroke[index - 1], stroke[index]];
        const end = plot.x(b.x);
        if (end - plot.x(a.x) < TOUCHING) {
            d += `L${pair(end, plot.y(b.y))}`;
            continue;
        }
        const third = (b.x - a.x) / 3;
        d +=
            `C${pair(plot.x(a.x + third), plot.y(a.y + (a.lean / unit) * third))} ` +
                `${pair(plot.x(b.x - third), plot.y(b.y - (b.lean / unit) * third))} ${pair(end, plot.y(b.y))}`;
    }
    return d;
}
/** The same curve from its last point to its first, joined to what was drawn before it: the lower edge of a band. */
export function strokeBack(stroke, { x: scale }, plot) {
    const unit = unitOn(scale);
    const last = stroke[stroke.length - 1];
    let d = `L${pair(plot.x(last.x), plot.y(last.y))}`;
    for (let index = stroke.length - 1; index > 0; index--) {
        const [a, b] = [stroke[index - 1], stroke[index]];
        if (plot.x(b.x) - plot.x(a.x) < TOUCHING) {
            d += `L${pair(plot.x(a.x), plot.y(a.y))}`;
            continue;
        }
        const third = (b.x - a.x) / 3;
        d +=
            `C${pair(plot.x(b.x - third), plot.y(b.y - (b.lean / unit) * third))} ` +
                `${pair(plot.x(a.x + third), plot.y(a.y + (a.lean / unit) * third))} ${pair(plot.x(a.x), plot.y(a.y))}`;
    }
    return d;
}
/** A stroke's points, in pixels. */
export const pointsOf = (stroke, plot) => stroke.map((knot) => [plot.x(knot.x), plot.y(knot.y)]);
/** A part of a line, drawn: at rest as `monotonePath` draws its points, on its way as they stand then. */
export const curveOf = (part, drawing, plot) => part.map((stroke) => (drawing.gliding ? strokePath(stroke, drawing, plot) : monotonePath(pointsOf(stroke, plot)))).join('');
/** What is under a part of a line, down to where the areas stand. */
export function areaOf(part, drawing, plot) {
    const base = plot.y(drawing.base).toFixed(2);
    return part
        .map((stroke) => {
        const [first, last] = [plot.x(stroke[0].x).toFixed(2), plot.x(stroke[stroke.length - 1].x).toFixed(2)];
        return `${curveOf([stroke], drawing, plot)}L${last} ${base}L${first} ${base}Z`;
    })
        .join('');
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
export function bandOf(upper, under, drawing, plot) {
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
