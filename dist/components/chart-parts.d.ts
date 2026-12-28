import type { ReactNode } from 'react';
import type { GlidingChart, GlidingPlot } from '../lib/chart-glide.js';
import type { Played } from '../lib/chart-played.js';
import type { MeterTone } from './meter-tones.js';
/** The marks of an axis: those new data brings fade in as those it leaves fade out, all of them gliding meanwhile. */
export declare function Marks({ still, marks }: {
    still: boolean;
    marks: {
        key: string | number;
        mark: ReactNode;
    }[];
}): import("react").JSX.Element | import("react").JSX.Element[];
/** The value axis: its lines across the plot, zero's the darkest, each with its value. */
export declare function ValueAxis({ chart, ticks, texts }: {
    chart: GlidingPlot;
    ticks: number[];
    texts: string[];
}): import("react").JSX.Element;
/** The words along the other axis, `y` pixels from the chart's top. A `scale` tells its moments from another's, of other words. */
export declare function PlaceAxis({ chart, ticks, scale, y, say }: {
    chart: GlidingChart;
    ticks: number[];
    scale?: string;
    y: number;
    say: (tick: number) => string;
}): import("react").JSX.Element;
/** Moments marked across the plot, each named at its top. */
export declare function Markers({ chart, markers }: {
    chart: GlidingChart;
    markers: {
        at: number;
        label: string;
    }[];
}): import("react").JSX.Element[];
/** Lines across the plot at a value (a limit, a target), each in its tone, named at their end. */
export declare function Limits({ chart, limits }: {
    chart: GlidingChart;
    limits: {
        value: number;
        label?: string;
        tone?: MeterTone;
    }[];
}): import("react").JSX.Element[];
/**
 * The lines, the bands, the bars: on their way, cut at the edges of the plot, but for the width of a stroke, and at the top
 * of the chart, which a value above the old scale would pass, over what is above it on the page.
 */
export declare function InPlot({ chart, children }: {
    chart: GlidingPlot;
    children: ReactNode;
}): import("react").JSX.Element;
/** What has a past and a future in the plot: while it is played to a moment (Playback), what is to come is faint. */
export declare function PlayedPlot({ chart, played, children }: {
    chart: GlidingChart;
    played: Played;
    children: ReactNode;
}): import("react").JSX.Element;
/** The moment a chart is played to: a line across the plot, and a dot that goes along each of its lines. */
export declare function PlayedMoment({ chart, played, lines }: {
    chart: GlidingChart;
    played: Played;
    lines: readonly {
        key: string;
        color: string;
    }[];
}): import("react").JSX.Element | null;
interface ReadProps {
    chart: GlidingChart;
    points: {
        key: string;
        color: string;
        value: number;
    }[];
}
/**
 * The moment that is read: a line across the plot, and a dot on each line there. It goes from a moment to the next as the
 * chart's tooltip does, and fades with it once nothing is read (`null`).
 */
export declare function ReadMoment({ moment, ...read }: ReadProps & {
    moment: number | null;
}): import("react").JSX.Element;
export {};
