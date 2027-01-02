// What fills a meter, part by part (a window's prompt, its tools, its conversation; a disk's groups): the segments its
// bar draws. The first four parts take the compare colours in their order, those after them one segment in the design's
// grey, as a donut's segments do: no fifth colour reads apart from the four for every reader.
import { COMPARE_COLOURS, MUTED_COLOUR } from '../lib/chart-colours.js';
/** A part's ratio as it is drawn: nothing below zero, nothing for what is not a number. */
export const partShare = (part) => (Number.isFinite(part.ratio) ? Math.max(0, part.ratio) : 0);
/**
 * The segments of a meter's parts, in their order; a part of nothing draws none. The first `coloured` parts (four at
 * most) take their colours, the others the grey: fewer where the last part is what the others leave ("Other").
 */
export function meterSegments(parts, coloured = COMPARE_COLOURS.length) {
    const own = parts.slice(0, Math.min(coloured, COMPARE_COLOURS.length)).map((part, index) => ({
        weight: partShare(part),
        colour: COMPARE_COLOURS[index],
        parts: [index],
    }));
    const rest = parts.slice(own.length);
    const segments = rest.length > 0
        ? [
            ...own,
            {
                weight: rest.reduce((sum, part) => sum + partShare(part), 0),
                colour: MUTED_COLOUR,
                parts: rest.map((_, index) => index + own.length),
            },
        ]
        : own;
    return segments.filter((segment) => segment.weight > 0);
}
/** The colour a part is drawn in: its own for the first `coloured` (four at most), the rest's grey after them. */
export function partColour(index, coloured = COMPARE_COLOURS.length) {
    return index < coloured ? (COMPARE_COLOURS[index] ?? MUTED_COLOUR) : MUTED_COLOUR;
}
