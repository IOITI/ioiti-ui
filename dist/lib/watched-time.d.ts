/** The time now to the second, or the one at which the tab was hidden while it is. */
export declare function watchedNow(): number;
/** Since when the tab is shown: 0 where it was never hidden, or where the clock was set back since. */
export declare function shownSince(): number;
/** Tells *listener* each second, and as the tab is hidden or shown. Returns how to stop. */
export declare function listenWatched(listener: () => void): () => void;
