// A chart that glides to its new data: where everything it draws stands, at rest and on its way (chart-frame.ts and
// bars-frame.ts say each step, glide.ts plays them).
import { barsGlide, sameBars } from './bars-frame.js';
import { chartGlide, knotAt, placeOn, sameFrame } from './chart-frame.js';
import { useGlide } from './glide.js';
/** How narrow a plot may be, in pixels. */
const NARROWEST = 10;
function useGlidingPlot(drawing, box, { empty, ...options }) {
    const drawn = useGlide(empty ? null : drawing, options);
    return {
        ...box,
        still: options.still,
        cut: drawing.cut ?? false,
        drawn,
        hold: drawn.hold,
        roomOf: (at) => Math.max(NARROWEST, box.width - at.left - box.right),
        y: (value, at = drawing) => box.top + placeOn(at.y, value) * box.height,
        seen: (place, at) => ({ visibility: (at.gliding || at.cut) && (place < -0.01 || place > 1.01) ? 'hidden' : undefined }),
    };
}
/** A chart of lines as *drawing* has it; new data glides in, but where it is `still`. */
export function useChartGlide(drawing, box, rest) {
    const plot = useGlidingPlot(drawing, box, { ...rest, same: sameFrame, between: chartGlide });
    const plotOf = (at) => ({
        x: (place) => at.left + place * plot.roomOf(at),
        y: (place) => box.top + place * box.height,
    });
    const x = (moment, at = drawing) => plotOf(at).x(placeOn(at.x, moment));
    return {
        ...plot,
        plotOf,
        x,
        point: (line, moment, value, at) => {
            const knot = at.gliding ? knotAt(at.lines[line], moment) : undefined;
            return knot ? { cx: plotOf(at).x(knot.x), cy: plotOf(at).y(knot.y) } : { cx: x(moment, at), cy: plot.y(value, at) };
        },
    };
}
/** A chart of bars as *drawing* has it; new data glides in, but where it is `still`. */
export const useBarsGlide = (drawing, box, rest) => useGlidingPlot(drawing, box, { ...rest, same: sameBars, between: barsGlide });
