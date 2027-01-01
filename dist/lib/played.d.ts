import type { Source } from './source.js';
/** The moment played, in milliseconds (or a step of a FanChart): `null` while all of it is shown. */
export interface PlayedStore extends Source<number | null> {
    set: (moment: number | null) => void;
    /** The same moment, told less often: for what renders. */
    slowly: Source<number | null>;
    /** The moments of the finest of the charts, in order: the playback goes from one to the next. */
    points: () => readonly number[];
    /** Has a chart's moments among them. Returns what takes them away. */
    follow: (moments: () => readonly number[]) => () => void;
    /** For how long a row of a moment alone stays lit, in the time that is played. */
    stay: number;
}
export declare function createPlayed(): PlayedStore;
/**
 * The moment a `Playback` has come to, in the `ChartGroup` around: in milliseconds, `null` while all of it is shown. Told
 * four times a second at most, for the figures of a page ("so far that day"); the charts follow it by themselves.
 */
export declare function usePlayedMoment(): number | null;
/**
 * Among *points* in order, within a period: the last at or before a moment (*way* 0), the one before it (−1) or the one
 * after it (1). None where the charts have no points there.
 */
export declare function beside(points: readonly number[], moment: number, way: -1 | 0 | 1, from: number, to: number): number | null;
interface Period {
    from: number;
    to: number;
    timeZone: string;
    locale: string;
    hourCycle: Intl.DateTimeFormatOptions['hourCycle'];
}
/**
 * How a moment of a period is written: its time of day where it is within a day, its day where its ends are whole days
 * apart (an hour more or less, over a change of clock), else both. To the second in a period of less than half an hour.
 */
export declare function periodText({ from, to, timeZone, locale, hourCycle }: Period): (t: number) => string;
export {};
