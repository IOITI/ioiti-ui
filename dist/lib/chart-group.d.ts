import type { RefObject } from 'react';
/** A stretch of time, from a moment to a later one, both in it: in milliseconds. */
export interface ChartSpan {
    from: number;
    to: number;
}
/** The moment read by a group of charts. */
export interface ReadStore {
    read: () => number | null;
    /** Told of each moment read, and of none. */
    subscribe: (told: () => void) => () => void;
    set: (moment: number | null) => void;
}
export declare function createReadStore(): ReadStore;
/** What the charts of a `ChartGroup` share. */
export interface ChartGroupState {
    store: ReadStore;
    /** The group's element: a press outside it lets go of the moment, one on another of its charts does not. */
    box: RefObject<HTMLDivElement | null>;
    /** The stretch shown by all of them; `undefined` where the group chooses none. */
    span: ChartSpan | null | undefined;
    setSpan: (span: ChartSpan | null) => void;
}
export declare const ChartGroupContext: import("react").Context<ChartGroupState | null>;
/** The index of the place nearest *at*, in places sorted. */
export declare function nearestOf(places: readonly number[], at: number): number;
/** The place that stands for *at* read in another chart: the nearest, unless it is further than half a step away. */
export declare function placeFor(places: readonly number[], at: number | null): number | null;
type Place = number | null;
/** The place a chart reads: its own, or in a `ChartGroup` the one of the moment read in any of them. */
export declare function useReadPlace(places: readonly number[]): readonly [Place, (next: Place | ((active: Place) => Place)) => void];
export {};
