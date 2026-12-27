import type { PointerEvent, RefObject } from 'react';
import type { ChartSpan } from '../lib/chart-group.js';
import type { HeldStore } from '../lib/held-span.js';
export interface SpanGiven {
    span?: ChartSpan | null;
    defaultSpan?: ChartSpan | null;
    onSpanChange?: (span: ChartSpan | null) => void;
    /** Whether it has a strip under it, where one is chosen too. */
    overview?: boolean;
}
export interface ChosenSpan {
    /** The stretch a chart shows, its own or its group's; `null` for the whole. */
    chosen: ChartSpan | null;
    /** Shows another; `null` where none can be chosen. */
    setSpan: ((span: ChartSpan | null) => void) | null;
    /** Where it is held by hand: its own, or its group's. */
    held: HeldStore | null;
}
/** The stretch a chart shows; and how it is changed, where it can be chosen. */
export declare function useChartSpan({ span: given, defaultSpan, onSpanChange, overview }: SpanGiven): ChosenSpan;
export interface SpanBand {
    ref: RefObject<SVGRectElement | null>;
    /** Draws the band between two places of the chart, in its pixels; `null`, and it fades. */
    show: (ends: readonly [number, number] | null) => void;
}
export declare function useSpanBand(): SpanBand;
interface DragOptions {
    band: SpanBand;
    /** The plot, from its left edge to its right one, in the chart's pixels. */
    plot: readonly [number, number];
    /** Told of the two places it was dragged between, in the chart's pixels. */
    choose: ((from: number, to: number) => void) | null;
}
/**
 * The pointer's events of a plot where a stretch can be dragged. `handled` says that a drag is under way: the moment under
 * the pointer is still read. A finger reads as it moves, and chooses once it has held still.
 */
export declare function useSpanDrag({ band, plot, choose }: DragOptions): {
    down: (event: PointerEvent<SVGRectElement>) => void;
    move: (event: PointerEvent<SVGRectElement>) => void;
    up: (event: PointerEvent<SVGRectElement>) => void;
    cancel: () => void;
};
export {};
