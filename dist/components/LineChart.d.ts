import type { ChartDetail } from '../lib/chart-details.js';
import type { ChartSpan } from '../lib/chart-group.js';
import type { MeterTone } from './meter-tones.js';
type Moment = number | string | Date;
export interface LineSeries {
    key: string;
    label: string;
    /** A colour of its own; the design's otherwise (one series in the series colour, four compared in theirs). */
    color?: string;
    /** Drawn dashed: a benchmark, a forecast. */
    dashed?: boolean;
}
/** A moment (`t`: milliseconds, a `Date` or an ISO string) and each series' value then; `null` is a gap. */
export type LinePoint = {
    t: Moment;
} & Record<string, Moment | number | null>;
export interface LineReference {
    value: number;
    label?: string;
    /** A limit's tone: `danger` for one not to cross, `warning` for one to watch. */
    tone?: MeterTone;
}
export interface LineMarker {
    t: Moment;
    label: string;
}
export interface LineChartProps {
    data: LinePoint[];
    series: LineSeries[];
    /** An area under the line, for a single series. */
    area?: boolean;
    /**
     * The series drawn as areas, each on the one under it, the first at the bottom, from zero: the parts of a total over
     * time. A moment missing a value of one is a gap across them all (`connectGaps` joins across it); the tooltip and the
     * table say the total too.
     */
    stacked?: boolean;
    /** Horizontal lines: a limit, a target. */
    references?: LineReference[];
    /** Moments marked across the chart: a restart, a release. */
    markers?: LineMarker[];
    /** Zero kept on the axis (a balance, a result), or the axis fitted to the values (a price, a delay). */
    zero?: boolean;
    height?: number;
    /** The time zone the times are read in. */
    timeZone?: string;
    /** A value in the tooltip and the table: as the interface's locale writes it by default, to a tenth ("1,234.5"). */
    formatValue?: (value: number) => string;
    /** A tick of the value axis: compact in the interface's locale by default ("1.2k"). */
    formatTick?: (value: number) => string;
    /**
     * The moment at the top of the tooltip and in the table: by default its day and time as the interface's locale writes
     * them, on its clock ("07 Oct 2026, 09:30"), its day alone on an axis of days or months.
     */
    formatTime?: (t: number) => string;
    /** More to say of a moment, under its series' values in the tooltip and in the table: "That day +€12.40". */
    details?: (point: LinePoint, index: number) => ChartDetail[];
    /**
     * A missing value is passed over and the line drawn through it: series measured on days of their own (runs
     * compared over the days of each). A gap in the line otherwise.
     */
    connectGaps?: boolean;
    /**
     * The stretch of time shown, `null` for the whole. With it, `defaultSpan` or `onSpanChange`, the reader chooses one: by
     * dragging across the chart, or with Shift and the arrows, then Enter; a double click, or a button, gives the whole
     * back. The value axis fits what is shown. In a `ChartGroup` that has one, the group's.
     */
    span?: ChartSpan | null;
    /** The stretch shown first, left to the chart: `null` for the whole, and one can be chosen. */
    defaultSpan?: ChartSpan | null;
    /** Told of the stretch chosen, `null` once the whole is back. */
    onSpanChange?: (span: ChartSpan | null) => void;
    /**
     * All of it in a strip under the axis, the stretch shown a window on it: held by its middle it moves along, by an edge it
     * widens or narrows, and a press beside it sends it there. The chart follows the hand, and those of its `ChartGroup` too
     * where the group has a stretch; `onSpanChange` is told as it is let go of. 44 px more than `height`.
     */
    overview?: boolean;
    showLegend?: boolean;
    /**
     * Lines drawn in when they first show, then gliding to new data, their axes with them (not where motion is reduced).
     * Another chart's data, more than half of its moments not there before, is drawn at once.
     */
    animated?: boolean;
    /**
     * Its name for a screen reader, and its table's caption. By default, in the interface's language, "Line chart of Run
     * 41, Run 42" and "Chart data".
     */
    'aria-label'?: string;
    className?: string;
}
/**
 * Values over time, up to four series compared, in the design's colours: a balance, runs side by side, a
 * delay against its limit; or stacked, the parts of a total. Its points are read by pointer or keyboard, and given
 * to screen readers as a table. For a value as it arrives, `LiveLineChart`; for categories, `BarChart`.
 */
export declare function LineChart({ data, series, area, stacked, references, markers, zero, height: ownHeight, timeZone, formatValue: givenFormatValue, formatTick: givenFormatTick, formatTime, details, connectGaps, span: givenSpan, defaultSpan, onSpanChange, overview, showLegend, animated, 'aria-label': name, className, }: LineChartProps): import("react").JSX.Element;
export {};
