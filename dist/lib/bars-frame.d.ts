import type { PlotFrame } from './chart-frame.js';
export interface Bar {
    x: number;
    y: number;
    width: number;
    height: number;
    /** How round its corners are: its top's, its bottom's. */
    top: number;
    bottom: number;
}
/** A category of the axis. */
export interface Category {
    /** Where its middle is. */
    middle: number;
    /** Its bars, by their series. */
    bars: Readonly<Record<string, Bar>>;
}
export interface BarsFrame extends PlotFrame {
    /** The plot's other edges. */
    top: number;
    right: number;
    bottom: number;
    /** How wide a category is. */
    step: number;
    /** In their order, by their keys. */
    categories: ReadonlyMap<string, Category>;
}
/** Whether two drawings at rest are the same one, whatever they were made of. */
export declare function sameBars(a: BarsFrame, b: BarsFrame): boolean;
/** Where a drawing has a value, from its top. */
export declare const levelOf: (frame: BarsFrame, value: number) => number;
/** The most bars a chart moves at each frame of a glide, as `GLIDING_POINTS`: each is an element of its own to draw. */
export declare const GLIDING_BARS = 300;
/**
 * Each step from what is drawn (at rest, or on its way itself) to new data, from 0 to 1; `null` where it is drawn at once:
 * a plot of another size, another chart (more than half of its categories were not there), or one of too many bars.
 */
export declare function barsGlide(from: BarsFrame, to: BarsFrame): ((progress: number) => BarsFrame) | null;
/** The bars of a trend: values without names, their categories told by their places. */
export interface TrendBarsFrame extends BarsFrame {
    values: readonly number[];
}
/**
 * Each step from the bars of a trend to those of the one that follows it, as `barsGlide`'s: those that have left stand
 * before its first place, 0.
 */
export declare function trendBarsGlide(from: TrendBarsFrame, to: TrendBarsFrame): ((progress: number) => TrendBarsFrame) | null;
