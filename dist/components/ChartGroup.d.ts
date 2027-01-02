import type { HTMLAttributes, ReactNode } from 'react';
import type { ChartSpan } from '../lib/chart-group.js';
/** The props of `ChartGroup`. */
export interface ChartGroupProps extends HTMLAttributes<HTMLDivElement> {
    /** The stretch of time every `LineChart` in it shows; `null` for all they have. */
    span?: ChartSpan | null;
    /** The one they show first, left to the group: `null` for all, and one can be chosen. */
    defaultSpan?: ChartSpan | null;
    /** Told of the stretch chosen in one of them, `null` once the whole is back. */
    onSpanChange?: (span: ChartSpan | null) => void;
    /** The charts, their rows (`moment`), a `Playback` and whatever stands among them. */
    children: ReactNode;
}
/**
 * Charts read together: the moment pointed at in one is read in all of them, with its line, its dots and its figures; a
 * stretch of time chosen in one (`span`, `defaultSpan` or `onSpanChange` given) is chosen in all. For `LineChart`,
 * `FanChart` and `CandlestickChart` over the same axis. A chart that has nothing near that moment says nothing. The rows in
 * it that say when they are of (`moment` on a `TableRow` or a `LiveListItem`, `rowMoment` on a `DataTable`) are read with
 * them: pointing at one reads its moment in the charts, and a moment read in one lights its rows. A `Playback` in it plays
 * them all.
 */
export declare function ChartGroup({ span: givenSpan, defaultSpan, onSpanChange, children, ...box }: ChartGroupProps): import("react").JSX.Element;
