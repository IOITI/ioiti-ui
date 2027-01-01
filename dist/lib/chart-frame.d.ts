/** Where a scale draws its values: `low` at `start`, `high` at `end`, the others between and beyond. */
export interface Scale {
    low: number;
    high: number;
    start: number;
    end: number;
}
/** A scale at rest, from one end of the plot to the other; a single value stands in the middle. */
export declare const scaleOver: (low: number, high: number) => Scale;
/** Where a scale draws a value. */
export declare const placeOn: ({ low, high, start, end }: Scale, value: number) => number;
/** The value a scale draws at a place. */
export declare const valueOn: ({ low, high, start, end }: Scale, place: number) => number;
/** A point of a line. */
export interface Knot {
    /** The moment it is of, by which it is told from one drawing to the next. */
    at: number;
    /** Where it is drawn, as fractions of the plot, from its left and from its top. */
    x: number;
    y: number;
    /** How fast the line goes down there, for one unit of the time scale. */
    lean: number;
}
/** Points joined one to the next. */
export type Stroke = Knot[];
/**
 * A line, in as many parts as its gaps leave, each drawn by an element of its own. At rest a part is one stroke; on the
 * way to new data, it draws what leaves with it too: strokes that go out by an edge of the plot.
 */
export type Line = Stroke[][];
/** What every drawing of a chart says of its plot. */
export interface PlotFrame {
    /** Its left edge, in pixels: the words of its value axis are longer or shorter. */
    left: number;
    /** Where its values are drawn. */
    y: Scale;
    /** On its way to new data: what it draws is cut at the edges of the plot. */
    gliding?: boolean;
    /** It shows a stretch of what it has: cut at the edges of the plot at rest too. */
    cut?: boolean;
}
export interface ChartFrame extends PlotFrame {
    /** Every moment of the data, by which a chart is told from another. */
    moments: readonly number[];
    x: Scale;
    /** Where the areas stand. */
    base: number;
    lines: Readonly<Record<string, Line>>;
    /** The lines drawn straight from a point to the next (the edges of a band). */
    straight?: ReadonlySet<string>;
}
/** A line of a drawing at rest, from the parts of its points: each a moment and a value. */
export declare function lineOf(parts: readonly (readonly (readonly [number, number])[])[], x: Scale, y: Scale): Line;
export declare const sameScale: (a: Scale, b: Scale) => boolean;
/**
 * Whether two drawings at rest are the same one, whatever arrays they were made of. One that a hand has holds but what is in
 * sight (`shownOver`): it is told by its window and its scale.
 */
export declare function sameFrame(a: ChartFrame, b: ChartFrame): boolean;
/** Where a line of a drawing is at a moment, between two of its points as on them: `null` in a gap and past its ends. */
export declare const lineAt: (frame: ChartFrame, key: string, moment: number) => Pick<Knot, "x" | "y"> | null;
export declare const mix: (from: number, to: number, progress: number) => number;
/** A scale on its way: the new one's values, from where the old one drew them. */
export declare const scaleBetween: (was: Scale, is: Scale, progress: number) => Scale;
/**
 * What a drawing shows of another stretch of its time, as a hand that holds that stretch has it: at rest or on its way, each
 * point goes where its moment does. Only what is in sight is drawn, and the point beyond each edge. The drawing as it is where
 * it has nothing of that stretch.
 */
export declare function shownOver(frame: ChartFrame, from: number, to: number): ChartFrame;
/**
 * The most points a chart moves at each frame of a glide: it is drawn at once past them, for no frame to come late. Measured
 * on a processor slowed four times: five charts of 800 points and less, gliding together, keep 48 frames a second.
 */
export declare const GLIDING_POINTS = 1500;
/**
 * Each step from what is drawn (at rest, or on its way itself) to new data, from 0 to 1; `null` where it is drawn at once:
 * another chart, one of too many points, or one of a single moment.
 */
export declare function chartGlide(from: ChartFrame, to: ChartFrame): ((progress: number) => ChartFrame) | null;
/** A trend: values without moments, a small line's. */
export interface TrendFrame extends ChartFrame {
    values: readonly number[];
}
/** The drawing of a trend, over a scale of its own; `base` is where its area stands. */
export declare function trendFrame(values: readonly number[], y: Scale, base: number): TrendFrame;
/**
 * How many values have left at the start of a trend for another to follow it: the shift by which most of its values are
 * found again, the smallest of those; `null` where less than half are, a trend of something else.
 */
export declare function shiftBetween(from: readonly number[], to: readonly number[]): number | null;
/** Each step from a trend to the one that follows it, as `chartGlide`'s. */
export declare function trendGlide(from: TrendFrame, to: TrendFrame): ((progress: number) => TrendFrame) | null;
/** Where a line ends in sight: at its last point, or where it goes under the edge of the plot. */
export declare function endInSight(frame: ChartFrame, key: string): Pick<Knot, 'x' | 'y'>;
/** Turns fractions of the plot into pixels. */
export interface Plot {
    x: (place: number) => number;
    y: (place: number) => number;
}
/**
 * A length of a drawing on its way, to a tenth of a pixel. Written from whole numbers, which takes a seventh of the time of
 * `toFixed`: writing its curves is most of what a chart does at each frame.
 */
export declare function tenths(length: number): string;
/** The point of a line that is of a moment, wherever it is drawn. */
export declare const knotAt: (line: Line | undefined, at: number) => Knot | undefined;
/** A stroke's curve on its way, from its first point to its last: `monotonePath` draws it at rest. */
export declare function strokePath(stroke: Stroke, { x: scale }: Pick<ChartFrame, 'x'>, plot: Plot): string;
/** The same curve from its last point to its first, joined to what was drawn before it: the lower edge of a band. */
export declare function strokeBack(stroke: Stroke, { x: scale }: Pick<ChartFrame, 'x'>, plot: Plot): string;
/** A stroke's points, in pixels. */
export declare const pointsOf: (stroke: Stroke, plot: Plot) => [number, number][];
/** A part of a line, drawn: at rest as `monotonePath` draws its points, on its way as they stand then. */
export declare const curveOf: (part: Stroke[], drawing: ChartFrame, plot: Plot) => string;
/** What is under a part of a line, down to where the areas stand. */
export declare function areaOf(part: Stroke[], drawing: ChartFrame, plot: Plot): string;
/** A part of a band of a stack: along its upper edge, then back along the upper edge of the band under it. */
export declare function bandOf(upper: Stroke[], under: Stroke[] | undefined, drawing: ChartFrame, plot: Plot): string;
