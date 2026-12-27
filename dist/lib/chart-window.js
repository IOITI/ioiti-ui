// The stretch of a chart as a window on all of it, in the strip under it (components/chart-overview.tsx): what of it is
// under the pointer, where a hand moves it, and the moments it holds once it is let go of. Pure.
import { nearestOf } from './chart-group.js';
/** How far from an edge it is taken, in pixels: by a mouse, and by a finger, which is wider. */
export const REACH = { mouse: 12, touch: 20 };
/**
 * What is at *x* of a window from *from* to *to* in a strip as wide as *end*, in pixels, an edge taken from as far as *reach*.
 * However narrow the window, a third of it is its middle.
 */
export function partAt(x, from, to, end, reach = REACH.mouse) {
    if (x < from - reach || x > to + reach)
        return 'beside';
    const inner = Math.min(reach, (to - from) / 3);
    if (x <= from + inner)
        return 'from';
    if (x >= to - inner)
        return 'to';
    return from <= 0 && to >= end ? 'whole' : 'middle';
}
const within = (value, low, high) => Math.max(low, Math.min(high, value));
/** A window moved by *by*, by one of its edges or whole. */
export function movedBy(window, part, by, { from, to, least }) {
    if (part === 'from')
        return { from: within(window.from + by, from, window.to - least), to: window.to };
    if (part === 'to')
        return { from: window.from, to: within(window.to + by, window.from + least, to) };
    const wide = window.to - window.from;
    const start = within(window.from + by, from, to - wide);
    return { from: start, to: start === to - wide ? to : start + wide };
}
/** A window drawn from a moment to another, either way. */
export function drawnTo(anchor, at, { from, to, least }) {
    const [low, high] = [within(Math.min(anchor, at), from, to - least), within(Math.max(anchor, at), from + least, to)];
    return at < anchor ? { from: Math.min(low, high - least), to: high } : { from: low, to: Math.max(high, low + least) };
}
/** The first and the last moment of a window, by their index: the nearest to its edges, never fewer than two of them. */
export function momentsOf(times, window, part) {
    const end = times.length - 1;
    let [first, last] = [nearestOf(times, window.from), nearestOf(times, window.to)];
    if (part === 'middle' || part === 'beside') {
        // Moved whole, it goes on lasting as long.
        const wide = window.to - window.from;
        if (window.to >= times[end])
            first = nearestOf(times, times[end] - wide);
        else
            last = nearestOf(times, times[first] + wide);
    }
    if (first < last)
        return [first, last];
    if (first > 0 && (part === 'from' || first === end))
        return [first - 1, first];
    return [first, Math.min(end, first + 1)];
}
/**
 * The moments a stretch shows, the first and the last by their index: those in it, and as it is held the one beyond each edge
 * too, whatever is between them. `null` where it shows the whole: none is chosen, or it holds fewer than two.
 */
export function momentsShown(times, span, held) {
    const end = times.length - 1;
    if (!span || end < 1)
        return null;
    if (held) {
        if (span.from >= times[end] || span.to <= times[0])
            return null;
        const after = times.findIndex((t) => t >= span.to);
        return [Math.max(0, times.findLastIndex((t) => t <= span.from)), after < 0 ? end : after];
    }
    const [first, last] = [times.findIndex((t) => t >= span.from), times.findLastIndex((t) => t <= span.to)];
    return first >= 0 && last > first ? [first, last] : null;
}
