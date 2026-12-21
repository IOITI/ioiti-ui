import type { StatusTone } from '../lib/tones.js';
import type { Candle, CandleGap, CandleLinePoint, CandleMarker } from './types.js';
type Moment = number | string | Date;
/** A bar as the chart holds it. */
export interface Bar {
    /** Its moment, in milliseconds. */
    t: number;
    /** Its place on the chart's axis: seconds of the wall clock of the data's time zone, as if it were UTC's. */
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number | null;
    /** The bar as it was given: what `details` is told of. */
    given: Candle;
}
/** A point of a series as the library takes it: a bar's prices, a line's value, or nothing (a gap). */
export type DrawnCandle = {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
} | {
    time: number;
};
export type DrawnValue = {
    time: number;
    value: number;
    color?: string;
} | {
    time: number;
};
/** What the chart draws of its data. */
export interface Prepared {
    /** The bars, in order; the gaps left out. */
    bars: Bar[];
    /** The bars and the gaps, in order, as the library takes them. */
    points: DrawnCandle[];
    /** The moment (milliseconds) of each time drawn, a gap's as a bar's: what `onRead` is told. */
    moments: Map<number, number>;
    /** How many bars were left out: a moment that is none, a price that is no number, a high under a low. */
    dropped: number;
}
/** A marker as the library takes it, its colour aside. */
export interface PlacedMarker {
    id: string;
    time: number;
    position: 'aboveBar' | 'belowBar' | 'atPriceTop' | 'atPriceBottom';
    shape: 'circle' | 'arrowUp' | 'arrowDown';
    tone: StatusTone;
    text: string;
    price?: number;
}
/** The milliseconds of a moment; NaN where it is none. */
export declare function msOf(t: Moment): number;
/** Seconds to add to a moment of UTC (in seconds) to read it as the wall clock of `timeZone`. */
export declare function zoneOffsetSeconds(seconds: number, timeZone: string): number;
/** A moment (milliseconds) as the chart must be given it to show the wall clock of `timeZone`: seconds. */
export declare function chartTime(ms: number, timeZone: string): number;
/** A bar given alone (one that moves, `live`): as the chart holds it, or null where it cannot be drawn. */
export declare function barFrom(item: Candle, timeZone: string): Bar | null;
/**
 * The bars and gaps, in order, each moment once (the last given of it), shifted to the time zone. A bar that cannot be
 * drawn is left out and counted. Where the clocks go back, an hour of wall-clock times comes twice: the library takes
 * each time after the one before, and the second hour is left out (it is no error).
 */
export declare function prepare(data: readonly (Candle | CandleGap)[], timeZone: string): Prepared;
/** A line's values, in order and shifted, as the library takes them; `null` a gap. */
export declare function lineOf(points: readonly CandleLinePoint[], timeZone: string): DrawnValue[];
/** A trend's points, each in the colour of its direction since the value before: rising, or falling. */
export declare function trendOf(points: readonly DrawnValue[], rising: string, falling: string): DrawnValue[];
/** The index of the last of `times` (in order) at or before `time`; -1 where all come after it. */
export declare function atOrBefore(times: readonly number[], time: number): number;
/** The length of a bar: the shortest step between two, in the chart's seconds; none for a single bar. */
export declare function stepOf(times: readonly number[]): number;
/**
 * The markers on the bars they fall in, in order: a moment before the first bar, or after a bar by its length or more
 * (in a pause, past the last), marks none.
 */
export declare function placeMarkers(markers: readonly CandleMarker[], times: readonly number[], timeZone: string): PlacedMarker[];
/** Decimals the prices are given with, read from the first bars: from 2 to 5 (a price under one has three, say). */
export declare function decimalsOf(bars: readonly Bar[]): number;
export {};
