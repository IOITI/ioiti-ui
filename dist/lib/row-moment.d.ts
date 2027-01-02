import type { ChartSpan, ReadStore } from './chart-group.js';
import type { PlayedStore } from './played.js';
/** A moment: in milliseconds, as a `Date` or as an ISO string. */
export type Moment = number | string | Date;
/** When a row is of: a moment (milliseconds, a `Date` or an ISO string), or how long it lasted (`to: null`, it still does). */
export type RowMoment = Moment | {
    from: Moment;
    to: Moment | null;
};
/** On the group's element. */
export declare const GROUP_ATTRIBUTE = "data-chart-group";
export declare const timeOf: (moment: Moment) => number;
/** What a row says of when it is, in its `data-moment`: nothing where it is no time. */
export declare function momentText(moment: RowMoment | null | undefined): string | undefined;
/** When a row is of, as it says it. */
export declare function momentOf(row: Element): ChartSpan;
/** Has the rows of *box*, a group's element, read with its charts, and lit as they are played. Returns what ends it. */
export declare function readWithRows(box: HTMLElement, store: ReadStore, played: PlayedStore): () => void;
