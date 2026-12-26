import type { PointerEvent, RefObject } from 'react';
import type { ChartSpan } from '../lib/chart-group.js';
export interface SpanGiven {
    span?: ChartSpan | null;
    defaultSpan?: ChartSpan | null;
    onSpanChange?: (span: ChartSpan | null) => void;
}
/** The stretch a chart shows, its own or its group's; and how it is changed, where it can be chosen. */
export declare function useChartSpan({ span: given, defaultSpan, onSpanChange }: SpanGiven): [ChartSpan | null, ((span: ChartSpan | null) => void) | null];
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
