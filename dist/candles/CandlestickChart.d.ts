import type { RefObject } from 'react';
import type { ChartDetail } from '../lib/chart-details.js';
import type { Candle, CandleGap, CandleLine, CandleLive, CandleMarker, CandlePane, CandlePicture, CandleRange } from './types.js';
type Moment = number | string | Date;
/** The props of `CandlestickChart`; `B` is the application's own bar, a `Candle` that may carry more for `details`. */
export interface CandlestickChartProps<B extends Candle = Candle> {
    /** The bars, and the moments with none (`{ t }`), in any order: sorted, a moment given twice kept once (the last). */
    data: (B | CandleGap)[];
    /** The time zone of the moments (the market's): its wall clock on the axis, in the readout and the table. UTC by default. */
    timeZone?: string;
    /** Decimals the prices are written with: as many as the bars have, from 2 to 5, by default. */
    decimals?: number;
    /** A price, in the readout, the table and on its scale: in the interface's locale, to `decimals`, by default. */
    formatPrice?: (value: number) => string;
    /** The bars' volume along the bottom of the prices, where they have one. On by default. */
    showVolume?: boolean;
    /** What the volume stands for, in the readout and the table: "Volume" in the interface's language by default. */
    volumeLabel?: string;
    /** Bars marked: a trade, an alert. */
    markers?: CandleMarker[];
    /** Lines over the prices, on their scale: what was measured on them. */
    lines?: CandleLine[];
    /** A line under the prices, in a panel of its own: an index under what follows it. */
    pane?: CandlePane;
    /** The last bars as they move, drawn as they come without the page being drawn again. */
    live?: CandleLive<B> | null;
    /** The periods it shows, as choices above it ("1D", "1W", "All"): each the end of the data, or all of it. */
    ranges?: CandleRange[];
    /** The period shown (a range's `value`), held by the caller. */
    range?: string;
    /** The period shown first; the last of `ranges` by default. */
    defaultRange?: string;
    /** Told of the period chosen. */
    onRangeChange?: (range: string) => void;
    /**
     * Changes when another view is shown (another instrument, another day): the whole period, or the range chosen, comes
     * back into view. The same view refreshed keeps its zoom.
     */
    view?: string;
    /** Moments to bring into view in place of the whole period: one trade of a day. */
    focus?: {
        from: Moment;
        to: Moment;
    } | null;
    /** Given, while the chart is on screen, what draws its picture: a canvas of what it shows, its markers included. */
    pictureRef?: RefObject<CandlePicture | null>;
    /** Told of the moment read (under the pointer, or reached by the keys), in milliseconds; `null` once none is. */
    onRead?: (t: number | null) => void;
    /** More to say of a bar, as it was given, in the readout and the table: "Spread 0.02". */
    details?: (bar: B) => ChartDetail[];
    /** The height of its plot, in pixels; 320 by default. */
    height?: number;
    /** The bars are on their way: a skeleton of candles in their place. */
    loading?: boolean;
    /**
     * It glides where it is sent (`focus`, a period, a key), its prices' scale with it, and a bar that comes pushes the others
     * along (not where motion is reduced). Other bars are drawn at once.
     */
    animated?: boolean;
    /** Its name for a screen reader, and its table's caption: "Candlestick chart" in the interface's language by default. */
    'aria-label'?: string;
    /** The classes of its outermost element. */
    className?: string;
}
/**
 * Prices over time, a candle a bar: its open, its high, its low and its close; what traded under it, trades marked,
 * lines over it and a line under it, the last bars as they move. Read under the pointer or by the keys, a bar's figures
 * stand above it. Drawn by Lightweight Charts (`ioiti-ui/candles`), in the design's colours of the look shown.
 */
export declare function CandlestickChart<B extends Candle = Candle>({ data, timeZone, decimals: givenDecimals, formatPrice: givenFormatPrice, showVolume, volumeLabel, markers, lines, pane, live, ranges, range: givenRange, defaultRange, onRangeChange, view, focus, pictureRef, onRead, details, height: ownHeight, loading, animated, 'aria-label': ariaLabel, className, }: CandlestickChartProps<B>): import("react").JSX.Element;
export {};
