import type { Transition } from 'framer-motion';
/** What is in view, as the library counts it: the index of the first point in time and of the last, in parts of a bar. */
export interface View {
    from: number;
    to: number;
}
/** What a scale of values goes from and to. */
export interface Span {
    min: number;
    max: number;
}
/** The scales of a chart: the prices', with the lines over them, the volume's, the one of the line under them. */
export type ScaleName = 'prices' | 'volume' | 'pane';
export type Spans = Partial<Record<ScaleName, Span | null>>;
/** A point of a series, as the library is given it: a candle, a value, or a gap. */
interface Point {
    time: number;
    low?: number;
    high?: number;
    value?: number;
}
/**
 * Each step from a view to another. Two that share some of their bars: the eye's own zoom, by the same factor at each
 * moment, about the bar that stays in its place. Two that do not: back until both are nearly in sight, then in again (van
 * Wijk and Nuij's way), where bars by the hundred would run past.
 */
export declare function viewBetween(from: View, to: View): (progress: number) => View;
/** The points in time the library counts: those of every series, in order. */
export declare function timesOf(series: readonly (readonly Point[])[]): number[];
/** What *series*, on one scale, go from and to in a view, of the points in time the library counts; `null`, none is there. */
export declare function spanIn(series: readonly (readonly Point[])[], times: readonly number[], view: View): Span | null;
/**
 * Each step of the scales along *view*, *spansOf* saying what each goes from and to in a view: evenly from *held* to where it
 * ends, and stepping back with a view that does, wide enough there for the bars it shows.
 */
export declare function spansBetween(held: Spans, view: (progress: number) => View, spansOf: (view: View) => Spans): (progress: number) => Spans;
export interface Sent {
    /** Where the view goes. */
    to: View;
    /** The library's own call, once it is there. */
    arrive: () => void;
    /** Where it starts from, if not from what is in view. */
    from?: View;
    transition?: Transition;
}
/**
 * The glides of a chart's view. *look* says what is in view, *show* writes it, *measure* gives what says what each scale goes
 * from and to in a view, of the chart as it is.
 */
export declare function glidingView({ look, show, measure }: {
    look: () => View | null;
    show: (view: View) => void;
    measure: () => (view: View) => Spans;
}): {
    /** Whether it is on its way. */
    going: () => boolean;
    /** Where the view is, or where it is going: a key pressed on the way counts from there. */
    goal: () => View | null;
    /** What a scale goes from and to on the way; `null` at rest, where it is the library's. */
    span: (scale: ScaleName) => Span | null;
    send: ({ to, arrive, from, transition }: Sent) => void;
    /** Left where it is: the reader has it in hand. */
    stop: () => void;
};
export {};
