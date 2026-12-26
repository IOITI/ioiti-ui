import React, { type ReactNode } from "react";
export interface StatCardProps {
    label: string;
    /** The headline number (usually the latest point of `trend`) */
    value: number;
    /** Points for the sparkline, oldest → newest */
    trend: number[];
    /** Names for each trend point, shown while scrubbing (e.g. "Oct 12") */
    trendLabels?: string[];
    /** Previous-period value → the delta is computed from it */
    previous?: number;
    /** …or give the delta in percent directly */
    delta?: number;
    /** Which direction is good news. Use "down" for churn, latency, costs */
    goodWhen?: "up" | "down";
    /**
     * Text under the number, e.g. "vs last 30 days" (ioiti-ui: by default "vs previous period", in the interface's
     * language)
     */
    period?: string;
    /** ioiti-ui: the figure and the line's points: as the interface's locale writes them by default ("1,234.5"). */
    format?: (n: number) => string;
    /** ioiti-ui: a class for the headline by the value shown (a profit green, a loss red), the scrubbed point's too. */
    toneOf?: (n: number) => string | undefined;
    color?: string;
    /** ioiti-ui: the figure counted up and the line drawn in when they first show, then gliding on as a point comes. */
    animated?: boolean;
    /**
     * ioiti-ui: the figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it
     * is stale. By itself in a `QueryState` that says how often it asks (`every`).
     */
    stale?: boolean;
    className?: string;
}
export declare function StatCard({ label, value, trend, trendLabels, previous, delta, goodWhen, period: givenPeriod, format: givenFormat, toneOf, color, animated, stale: givenStale, className, }: StatCardProps): React.JSX.Element;
/** The props of `StatGrid`. */
export interface StatGridProps {
    /** The cards: StatCard's. */
    children: ReactNode;
    className?: string;
}
export declare function StatGrid({ children, className }: StatGridProps): React.JSX.Element;
