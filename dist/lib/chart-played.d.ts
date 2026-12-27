import type { ChartFrame } from './chart-frame.js';
import type { GlidingChart } from './chart-glide.js';
/** What a chart draws of the moment played, by its names in the drawing. */
export interface Played {
    /** Whether a moment is played: none, and all of the chart is shown. */
    on: boolean;
    /** How far the chart was by then, from its left. */
    past: (at: ChartFrame) => {
        width: number;
    };
    /** The line across the plot, there. */
    moment: (at: ChartFrame) => {
        x1: number;
        x2: number;
        visibility: 'hidden' | undefined;
    };
    /** The point of a line there: none in a gap. */
    point: (line: string, at: ChartFrame) => {
        cx: number;
        cy: number;
        visibility: 'hidden' | undefined;
    };
}
/** How strongly what is to come is drawn, once it has faded. */
export declare const TO_COME = 0.22;
/** The names of what is drawn of the moment, in the chart's drawing. */
export declare const PLAYED: {
    past: string;
    moment: string;
    point: (line: string) => string;
};
/** The moment played, as *chart* draws it along these lines; its own *moments* are among those the playback steps by. */
export declare function usePlayed(chart: GlidingChart, lines: readonly string[], moments: readonly number[]): Played;
