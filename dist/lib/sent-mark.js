// The mark of what is chosen, sent from what had it to what has it: the filled button of a row, the bar of a matrix's cell,
// the ring of the best one. It is drawn in what has it now, in place of its own, for as long as it goes, then taken away: at
// rest each is as React drew it, and nothing is added to the page. By an animation of the browser's: there is none in a test.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { isMotionReduced } from './motion.js';
import { timing } from './motion-timing.js';
import { motionTransitions } from './motion-tokens.js';
const GOES = timing(motionTransitions.easeSoft);
const write = (element, styles) => {
    for (const [name, value] of Object.entries(styles))
        element.style.setProperty(name, value);
};
/** Its mark comes or goes at once, not in a fade of its own: only its words change colour in the time they take. */
function atOnce(element, change) {
    element.style.setProperty('transition-property', 'color');
    change?.();
    // Read, and so drawn, before its own transitions are given back.
    void getComputedStyle(element).backgroundColor;
    element.style.removeProperty('transition-property');
}
function send(from, to, { className, bare, behind = false }) {
    const drawn = document.createElement('span');
    drawn.setAttribute('aria-hidden', 'true');
    drawn.className = className;
    const held = { ...bare, position: 'relative', 'z-index': behind ? '-1' : '1' };
    const [place, { width, height }] = [to.getBoundingClientRect(), getComputedStyle(to)];
    const [left, top] = [-to.clientLeft, -to.clientTop];
    atOnce(to, () => write(to, held));
    // As large as what holds it, its edge included; under its words.
    write(drawn, { position: 'absolute', inset: `${top}px ${left}px`, 'z-index': '-1', 'pointer-events': 'none' });
    to.append(drawn);
    drawn.animate([
        { left: `${from.left - place.left + left}px`, top: `${from.top - place.top + top}px`, width: `${from.width}px`, height: `${from.height}px` },
        { left: `${left}px`, top: `${top}px`, width, height },
    ], GOES);
    const end = () => {
        clearTimeout(timer);
        if (!drawn.isConnected)
            return;
        drawn.remove();
        atOnce(to, () => Object.keys(held).forEach((name) => to.style.removeProperty(name)));
    };
    const timer = setTimeout(end, GOES.duration);
    return { end, place: () => (drawn.isConnected ? drawn.getBoundingClientRect() : null) };
}
/**
 * Sends the mark of what is chosen to what has it, each time it is another's. *find* gives what has it, once drawn: null
 * where nothing has it, or more than one does, and nothing is sent then.
 */
export function useSentMark(find, mark) {
    const last = useRef(null);
    const sent = useRef(null);
    useLayoutEffect(() => {
        const [was, now] = [last.current, find()];
        last.current = now;
        if (was === now)
            return;
        const from = sent.current?.place() ?? (was?.isConnected ? was.getBoundingClientRect() : null);
        sent.current?.end();
        if (!was || !now || !from?.width || document.hidden || isMotionReduced() || typeof now.animate !== 'function')
            return;
        atOnce(was);
        sent.current = send(from, now, mark);
    });
    useEffect(() => () => sent.current?.end(), []);
}
/** What is chosen in *box*, by *selector*: null where it is none, or several. */
export function onlyOne(box, selector) {
    const found = box?.querySelectorAll(selector);
    return found?.length === 1 ? found[0] : null;
}
