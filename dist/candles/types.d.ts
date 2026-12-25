import type { StatusTone } from '../lib/tones.js';
/** A moment: milliseconds since 1970, a `Date`, or an ISO string. */
type Moment = number | string | Date;
/** A bar of prices: its moment (`t`, the moment it opens), its four prices, and what traded in it. */
export interface Candle {
    t: Moment;
    open: number;
    high: number;
    low: number;
    close: number;
    /** What traded in it, or what stands for it (quote changes): drawn along the bottom of the prices. */
    volume?: number | null;
    /**
     * When it began and ended, for a bar of no fixed length (a range bar lasts as long as the price takes), whose `t` is
     * its place on the axis alone, no other bar's: written in place of `t`, and what a marker falls in.
     */
    period?: {
        from: Moment;
        to: Moment;
    };
}
/** A moment with no bar: its place stays empty, a pause in the data, where the bars around it give it room. */
export interface CandleGap {
    t: Moment;
}
/** A bar marked: a trade, an alert, an order. */
export interface CandleMarker {
    /** The moment marked: drawn on the bar it falls in. */
    t: Moment;
    /** Its words, beside it: "Buy 1.234". */
    label?: string;
    /** Over the bar, or under it; with a `price`, over or under that price. Over by default. */
    position?: 'above' | 'below';
    /** The price it stands at, on the scale of the prices: what a trade was made at. */
    price?: number;
    /** An arrow up or down; a dot by default. */
    shape?: 'circle' | 'arrowUp' | 'arrowDown';
    /** What it means, in the colour text of that tone has: a gain `success`, a loss `danger`. Neutral by default. */
    tone?: StatusTone;
}
/** A value of a line at a moment; `null` leaves a gap. */
export interface CandleLinePoint {
    t: Moment;
    value: number | null;
}
/** A line over the prices, on their scale: what was measured on them (an average, a level, a limit). */
export interface CandleLine {
    /** What tells it from the others. */
    key: string;
    /** Its name, in the readout and the table. */
    label: string;
    points: CandleLinePoint[];
    /**
     * How it is drawn: in the next of the compare colours (`compare`, by default); `trend`, each stretch in the colour of
     * its direction (rising or falling since the point before); `level`, a level the prices are compared with; `band`,
     * dashed and faint, a limit around one.
     */
    kind?: 'compare' | 'trend' | 'level' | 'band';
}
/** A line under the prices, in a panel of its own on the same time axis: an index under what follows it. */
export interface CandlePane {
    /** Its name, in the readout and the table. */
    label: string;
    points: CandleLinePoint[];
    /** Its moments marked, as the prices' are. */
    markers?: CandleMarker[];
    /** Decimals its values are written with; 2 by default. */
    decimals?: number;
}
/** A period the chart shows, as one of the choices above it. */
export interface CandleRange {
    /** What tells it from the others: what `onRangeChange` is told. */
    value: string;
    /** Its words on the choice: "1D", "1W". */
    label: string;
    /** How much of the end of the data it shows, in milliseconds; all of it where none is given. */
    span?: number;
}
/**
 * The last bars as they move (a stream of quotes), handed to the chart as a channel rather than as data: it draws each
 * change without the page being drawn again. It goes on from the data given with it: other data (another length of bar)
 * comes with a channel of its own. `B` is the application's own bar, as in `data`.
 */
export interface CandleLive<B extends Candle = Candle> {
    /** The bars moving now, in order (the last bar, and any opened after it); null before the first. One that closed stays drawn until the next data. */
    current(): B[] | null;
    /** Told of each change; gives back what stops it. */
    subscribe(listener: (bars: B[]) => void): () => void;
}
/** What the chart gives of itself while it is on screen: a canvas of what it shows, its markers included. */
export type CandlePicture = () => HTMLCanvasElement | null;
export {};
