// Time as a page is watched. While its tab is hidden it stands still: a page stops asking its server then (TanStack Query
// polls the tab shown only), and what it waits for is waited for anew once the tab is shown again.
import { listenNow, nowOf } from './now.js';
const SECOND = 1000;
let hiddenAt = null;
let shownAt = 0;
/** Reads whether the tab is shown, as it changes. */
function look() {
    if (document.visibilityState === 'hidden')
        hiddenAt ??= Date.now();
    else if (hiddenAt !== null) {
        hiddenAt = null;
        shownAt = Date.now();
    }
}
/** The time now to the second, or the one at which the tab was hidden while it is. */
export function watchedNow() {
    // The second's clock runs slowly in a hidden tab: behind the moment the tab was shown again, until it is read next.
    return hiddenAt ?? Math.max(nowOf(SECOND), shownSince());
}
/** Since when the tab is shown: 0 where it was never hidden, or where the clock was set back since. */
export function shownSince() {
    return shownAt > Date.now() ? 0 : shownAt;
}
/** Tells *listener* each second, and as the tab is hidden or shown. Returns how to stop. */
export function listenWatched(listener) {
    look();
    const stop = listenNow(SECOND, listener);
    const changed = () => {
        look();
        listener();
    };
    document.addEventListener('visibilitychange', changed);
    return () => {
        stop();
        document.removeEventListener('visibilitychange', changed);
    };
}
