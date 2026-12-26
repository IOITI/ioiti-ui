/** A part of what a meter holds: what it is, and its share of the whole. */
export interface MeterPart {
    /** What it is ("System prompt"): said with its share to a screen reader. */
    label: string;
    /** Its share of the whole, 0 to 1. */
    ratio: number;
}
/** A segment of a meter's bar: one part, or the parts after the fourth together. */
export interface MeterSegment {
    /** Its weight among the segments: they share the meter's fill in proportion. */
    weight: number;
    colour: string;
    /** The parts it draws, by their index among the parts. */
    parts: number[];
}
/** A part's ratio as it is drawn: nothing below zero, nothing for what is not a number. */
export declare const partShare: (part: MeterPart) => number;
/**
 * The segments of a meter's parts, in their order; a part of nothing draws none. The first `coloured` parts (four at
 * most) take their colours, the others the grey: fewer where the last part is what the others leave ("Other").
 */
export declare function meterSegments(parts: readonly MeterPart[], coloured?: number): MeterSegment[];
/** The colour a part is drawn in: its own for the first `coloured` (four at most), the rest's grey after them. */
export declare function partColour(index: number, coloured?: number): string;
