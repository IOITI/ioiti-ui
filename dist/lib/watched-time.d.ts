/** The time now to the second, or the one at which the tab was hidden while it is. */
export declare function watchedNow(): number;
/** Since when the tab is shown: 0 where it was never hidden, or where the clock was set back since. */
export declare function shownSince(): number;
/** What is told as the tab is left and come back to. */
export interface Absent {
    /** The tab is hidden: what it shows now is what was last seen. */
    left: () => void;
    /** It is shown again: since when it was hidden, in milliseconds, or null where that is less than a minute. */
    back: (since: number | null) => void;
}
/** Tells *listener* each second, and as the tab is hidden or shown. Returns how to stop. */
export declare function listenWatched(listener: () => void): () => void;
/** Tells *one* as the tab is hidden, then as it is shown again. Returns how to stop. */
export declare const listenAbsence: (one: Absent) => (() => void);
