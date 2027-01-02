import React from "react";
import { type TimestampedPoint } from "../../lib/dashboard-chart-utils.js";
export { buildFrame, valueAt, visibleExtent } from "../../lib/dashboard-chart-utils.js";
export interface LiveLineChartProps {
    /**
     * Your data feed. Called once; call `push(value)` whenever a new reading arrives
     * and return a cleanup function (close the socket, clear the timer…).
     */
    source?: (push: (value: number, time?: number) => void) => void | (() => void);
    /** Values already known, oldest → newest, spaced `intervalMs` apart and ending now */
    initial?: number[];
    /** ioiti-ui: values already known with their own times (ms), oldest → newest: what the tab kept of a feed. */
    initialPoints?: TimestampedPoint[];
    /** How often readings arrive, roughly. Also the small delay that makes motion silky (default 1000) */
    intervalMs?: number;
    /** Seconds visible on screen (default 60) */
    windowSeconds?: number;
    height?: number;
    color?: string;
    unit?: string;
    /** ioiti-ui: a reading: as the interface's locale writes it by default, to a tenth at most ("1,234.5"). */
    formatValue?: (n: number) => string;
    /**
     * ioiti-ui: the y-axis labels (EasyUI's compact numbers, in the interface's locale by default: "1.2k"), short enough
     * for the left margin.
     */
    formatTick?: (n: number) => string;
    /**
     * ioiti-ui: the change over the window as the readout says it (latest minus the value at the window's start), in
     * the series' own units, as `formatValue` takes them: a difference, never a percentage. EasyUI gave a percentage
     * of the first value ever pushed, which means nothing for a value that is itself a percentage.
     */
    formatChange?: (change: number) => string;
    domain?: [number, number];
    /** Big current value + pause button above the chart (default true) */
    showReadout?: boolean;
    /**
     * ioiti-ui: the digits of its current value that changed move, as KpiTile's: for one whose readings come further apart
     * than the digits move (320 ms), which are else shown at once. By itself in a `QueryState` that says how often it asks
     * (`every`).
     */
    animate?: boolean;
    /**
     * ioiti-ui: its latest value is old: what sends them stopped. It is muted, its change with it, a screen reader hears that
     * it is stale, and the button beside it says that it waits, no longer that it is live. By itself in a `QueryState` that
     * says how often it asks (`every`).
     */
    stale?: boolean;
    /** ioiti-ui: its name for a screen reader: "Live chart of the last 60 s, currently 42" by default, in its language. */
    "aria-label"?: string;
    className?: string;
}
export declare function LiveLineChart({ source, initial, intervalMs, windowSeconds, height: ownHeight, color, unit, formatValue: givenFormatValue, formatTick: givenFormatTick, formatChange, initialPoints, domain, showReadout, animate, stale: givenStale, "aria-label": name, className, }: LiveLineChartProps): React.JSX.Element;
