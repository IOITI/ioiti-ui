import type { ChartSpan } from '../lib/chart-group.js';
import type { HeldStore } from '../lib/held-span.js';
/** A line of the chart, its points as moments and values, split at its gaps. */
export interface OverviewLine {
    key: string;
    color: string;
    shown: boolean;
    parts: (readonly [number, number])[][];
    /** The one a band stands on, in a stack. */
    under?: string;
}
interface WholeProps {
    times: readonly number[];
    /** Those hidden too: a band stands on one. */
    lines: readonly OverviewLine[];
    stacked: boolean;
    zero: boolean;
    /** As wide as the chart, in pixels. */
    width: number;
    still: boolean;
}
export interface ChartOverviewProps extends WholeProps {
    /** What the chart is named, for its two edges to be told from another's. */
    name: string;
    /** The stretch shown while none is held, its ends among the moments: all of them where none was chosen. */
    shown: ChartSpan;
    held: HeldStore;
    /** Told of the stretch as it is let go of, `null` for the whole; and whether by the keys, whose thumb says it itself. */
    onChoose: (span: ChartSpan | null, byKeys: boolean) => void;
    /** A moment in words. */
    say: (t: number) => string;
}
export declare function ChartOverview({ name, shown, held, onChoose, say, ...whole }: ChartOverviewProps): import("react").JSX.Element;
export {};
