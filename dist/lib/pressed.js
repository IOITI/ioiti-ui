// A control pressed by its key is seen pressed: nothing is under the pointer then, and the eye finds what was done. It gives
// as it does under a finger for as long as the key is down, and comes back as it is let go of.
import { isMotionReduced } from './motion.js';
import { timing } from './motion-timing.js';
import { motionTransitions } from './motion-tokens.js';
/** As long as it is held at most: a Mac says nothing of a key let go of while ⌘ is down. */
const HELD_MS = 400;
export function seenPressed(control) {
    if (typeof control.animate !== 'function')
        return;
    // Motion reduced, it dims: a fade stays.
    const give = control.animate(isMotionReduced() ? { opacity: 0.6 } : { scale: '0.97' }, { ...timing(motionTransitions.easeFast), fill: 'forwards' });
    const heard = new AbortController();
    const release = () => {
        clearTimeout(wait);
        heard.abort();
        give.reverse();
    };
    const wait = setTimeout(release, HELD_MS);
    window.addEventListener('keyup', release, { signal: heard.signal });
    window.addEventListener('blur', release, { signal: heard.signal });
}
