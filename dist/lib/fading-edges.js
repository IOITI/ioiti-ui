// What scrolls sideways (a table wider than its room, a long line of code) says on which side there is more, and fades out
// there (finish.css): cut clean, its last column looked like the last one there is. Told by an attribute on what scrolls,
// written by hand, so that nothing is drawn again as it scrolls, and only as a side changes. Without ResizeObserver
// (jsdom), nothing is told. A control the keys reach there is brought past the fade: a browser leaves one it sees a part of
// where it is, its focus ring in the fade.
//
// The first column of a table may stay in sight as the others scroll under it: the name of a row is what its figures are
// read by, and on a phone it left with the first of them. It stays where that leaves the others two fifths of the frame
// at least (a column of figures, on a phone); the fade of that side then begins past it.
import { useLayoutEffect } from 'react';
import { isFocusSeen } from './focus-seen.js';
/** The sides where there is more: `start`, `end`. `moved` once it has scrolled: a side then fades in, not as it is drawn. */
export const MORE_ATTRIBUTE = 'data-more';
/** Set while the table's first column stays in sight, its width beside it as `--first-column` (finish.css). */
export const FIRST_STAYS_ATTRIBUTE = 'data-first-stays';
/** How wide the fade is, in pixels: finish.css's. */
const FADE = 24;
/** The most of its frame a first column takes to stay: the others need room to be read in. */
const FIRST_SHARE = 0.6;
/** The cell that says how wide the first column of the table in *frame* is, where the column can stay. */
function firstCell(frame) {
    const table = frame.firstElementChild;
    // Under a cell over several rows, the first cell of a row is another column's.
    if (!(table instanceof HTMLTableElement) || table.querySelector('[rowspan]'))
        return null;
    // A cell over several columns (a heading among the rows, "nothing to show") says nothing of the first one's width.
    for (const row of table.rows)
        if (row.cells[0]?.colSpan === 1)
            return row.cells[0];
    return null;
}
/** How wide the column that stays is: 0 where none does. */
const staying = (frame) => (frame.hasAttribute(FIRST_STAYS_ATTRIBUTE) ? Number.parseFloat(frame.style.getPropertyValue('--first-column')) || 0 : 0);
/** Scrolls *frame* sideways, no more than it takes, for *control* to stand clear of the fades. */
function clearOfFades(frame, control) {
    const kept = staying(frame);
    // In the column that stays, it is in sight wherever the others are.
    if (kept > 0 && control.closest('td, th')?.cellIndex === 0)
        return;
    const [held, at] = [frame.getBoundingClientRect(), control.getBoundingClientRect()];
    const [before, after] = [at.left - held.left - kept - FADE, at.right - held.left - frame.clientWidth + FADE];
    // As far as its start allows, where it is wider than what is between them.
    if (before < 0)
        frame.scrollLeft += before;
    else if (after > 0)
        frame.scrollLeft += Math.min(before, after);
}
/** Watches what *frame* holds beyond its edges, as it scrolls and as either is resized. Returns what ends the watch. */
export function watchEdges(frame, { firstStays = false } = {}) {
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
    // The cell its first column is measured by, whose width may change while the table's does not.
    let measured = null;
    const keepFirst = () => {
        const cell = firstStays ? firstCell(frame) : null;
        if (cell !== measured) {
            if (measured)
                sizes.unobserve(measured);
            if (cell)
                sizes.observe(cell);
            measured = cell;
        }
        const width = cell?.offsetWidth ?? 0;
        if (width > 0 && frame.scrollWidth - frame.clientWidth > 1 && width <= frame.clientWidth * FIRST_SHARE) {
            frame.style.setProperty('--first-column', `${width}px`);
            frame.setAttribute(FIRST_STAYS_ATTRIBUTE, '');
        }
        else {
            frame.style.removeProperty('--first-column');
            frame.removeAttribute(FIRST_STAYS_ATTRIBUTE);
        }
    };
    const look = () => {
        // Its scrollbar (rows that scroll in a capped frame) stands whole, past the fade.
        const bar = frame.offsetWidth - frame.clientLeft - frame.clientWidth;
        if (bar > 0)
            frame.style.setProperty('--more-bar', `${bar}px`);
        else
            frame.style.removeProperty('--more-bar');
        keepFirst();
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
export function useFadingEdges(ref, { firstStays = false } = {}) {
    useLayoutEffect(() => (ref.current ? watchEdges(ref.current, { firstStays }) : undefined), [ref, firstStays]);
}
