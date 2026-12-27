import type { Ref } from 'react';
import type { DataAttributes } from '../lib/data-attributes.js';
import type { Moment } from '../lib/row-moment.js';
export interface PlaybackProps extends DataAttributes {
    /** The first moment it plays (milliseconds, a `Date` or an ISO string): the opening of a day. A step, over a `FanChart`. */
    from: Moment;
    /** The last one, once which all of it is shown again. */
    to: Moment;
    /** The moment it stands at, in milliseconds; `null` for all of it shown. */
    value?: number | null;
    /** The moment it stands at first, left to it: all of it is shown by default (`null`). */
    defaultValue?: number | null;
    /**
     * Told of the moment it stands at, once it is let go of, paused, or played to its end (`null`). Never as it plays:
     * `usePlayedMoment` says it then.
     */
    onChange?: (value: number | null) => void;
    /** Whether it plays, held by the page: another button of yours. It never starts by itself. */
    playing?: boolean;
    /** Told as it starts and as it stops, by its button, a key or its end. */
    onPlayingChange?: (playing: boolean) => void;
    /** How long the whole takes, in milliseconds, at its own speed (1): thirty seconds by default. */
    duration?: number;
    /** The speeds to choose from, times its own; a single one is not shown. */
    speeds?: number[];
    /** The time zone the moments are read in. */
    timeZone?: string;
    /**
     * The moment in words: by default the time of day within a day, the day where `from` and `to` are whole days apart, else
     * both. Over a `FanChart`, give it the words of a step.
     */
    formatTime?: (t: number) => string;
    /** Its name for a screen reader: "Playback" by default. */
    'aria-label'?: string;
    /** Its layout: it is as wide as the room it has, its speeds under it where that is narrow. */
    className?: string;
    /** The handle's id (its range input). */
    id?: string;
    /** The handle (its range input), to focus it. */
    ref?: Ref<HTMLInputElement>;
}
/**
 * A day played again, in the `ChartGroup` it stands in: what is to come is faint in its charts (`LineChart`, `FanChart`,
 * `CandlestickChart`), a line and dots go along them, and the rows that have a `moment` are lit as they happen. Its button
 * or Space plays it and pauses it; its handle goes to any moment; the page's own figures follow with `usePlayedMoment`.
 */
export declare function Playback({ from, to, value, defaultValue, onChange, playing: givenPlaying, onPlayingChange, duration, speeds, timeZone, formatTime, 'aria-label': name, className, id, ref, ...rest }: PlaybackProps): import("react").JSX.Element;
