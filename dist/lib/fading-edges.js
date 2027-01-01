// What scrolls sideways (a table wider than its room, a long line of code) says on which side there is more, and fades out
// there (finish.css): cut clean, its last column looked like the last one there is. Told by an attribute on what scrolls,
// written by hand, so that nothing is drawn again as it scrolls, and only as a side changes. Without ResizeObserver
// (jsdom), nothing is told. A control the keys reach there is brought past the fade: a browser leaves one it sees a part of
// where it is, its focus ring in the fade.
import { useLayoutEffect } from 'react';
import { isFocusSeen } from './focus-seen.js';
/** The sides where there is more: `start`, `end`. `moved` once it has scrolled: a side then fades in, not as it is drawn. */
export const MORE_ATTRIBUTE = 'data-more';
/** How wide the fade is, in pixels: finish.css's. */
const FADE = 24;
/** Scrolls *frame* sideways, no more than it takes, for *control* to stand clear of the fades. */
function clearOfFades(frame, control) {
    const [held, at] = [frame.getBoundingClientRect(), control.getBoundingClientRect()];
    const [before, after] = [at.left - held.left - FADE, at.right - held.left - frame.clientWidth + FADE];
    // As far as its start allows, where it is wider than what is between them.
    if (before < 0)
        frame.scrollLeft += before;
    else if (after > 0)
        frame.scrollLeft += Math.min(before, after);
}
/** Watches what *frame* holds beyond its edges, as it scrolls and as either is resized. Returns what ends the watch. */
export function watchEdges(frame) {
    if (typeof ResizeObserver === 'undefined')
        return () => { };
    const tell = (moved) => {
        const beyond = frame.scrollWidth - frame.clientWidth;
        // Widths are read in whole pixels: one more is none.
        const sides = [frame.scrollLeft > 1 && 'start', beyond - frame.scrollLeft > 1 && 'end'].filter(Boolean);
        const said = sides.length ? [...sides, moved && 'moved'].filter(Boolean).join(' ') : null;
        if (said === frame.getAttribute(MORE_ATTRIBUTE))
            return;
        if (said === null)
            frame.removeAttribute(MORE_ATTRIBUTE);
        else
            frame.setAttribute(MORE_ATTRIBUTE, said);
    };
    const look = () => {
        // Its scrollbar (rows that scroll in a capped frame) stands whole, past the fade.
        const bar = frame.offsetWidth - frame.clientLeft - frame.clientWidth;
        if (bar > 0)
            frame.style.setProperty('--more-bar', `${bar}px`);
        else
            frame.style.removeProperty('--more-bar');
        tell(false);
    };
    // At once as it is drawn, then a frame after each change. A font that comes late makes a line fit: its fade taken off while
    // the browser is still telling who changed size, Safari takes the scrollbar off too, what is around it is resized in its
    // turn, and the page is told of an error ("ResizeObserver loop completed with undelivered notifications").
    let drawn = false;
    let next = 0;
    const sizes = new ResizeObserver(() => {
        if (!drawn) {
            drawn = true;
            look();
            return;
        }
        cancelAnimationFrame(next);
        next = requestAnimationFrame(look);
    });
    sizes.observe(frame);
    if (frame.firstElementChild)
        sizes.observe(frame.firstElementChild);
    const scrolled = () => tell(true);
    const focused = ({ target }) => {
        if (target instanceof Element && target !== frame && isFocusSeen(target))
            clearOfFades(frame, target);
    };
    frame.addEventListener('scroll', scrolled, { passive: true });
    frame.addEventListener('focusin', focused);
    return () => {
        cancelAnimationFrame(next);
        sizes.disconnect();
        frame.removeEventListener('scroll', scrolled);
        frame.removeEventListener('focusin', focused);
    };
}
/** Has the element of *ref* fade on the side where there is more. */
export function useFadingEdges(ref) {
    useLayoutEffect(() => (ref.current ? watchEdges(ref.current) : undefined), [ref]);
}
