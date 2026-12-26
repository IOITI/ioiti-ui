import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useIsPresent, usePresenceData } from 'framer-motion';
import { useLayoutEffect, useRef } from 'react';
import { announce } from '../lib/announce.js';
import { HALF_GONE } from '../lib/crossing.js';
import { glideSize, sizeOf } from '../lib/gliding-size.js';
import { comeInTurn } from '../lib/in-turn.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { PAGE_STACK } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
import { WorkEndedContext } from './work-context.js';
/** How long work that ended well stays in sight, its bar filling to its end and its check drawn, in seconds. */
const HOLD = 0.22;
/** How far under its place each block of a result starts, in pixels. */
const RISE = 8;
/**
 * Work that ends in front of the reader and leaves something: a run that gives its report, an import its rows. Ended well,
 * the bar of the work fills to its end and a check is drawn, then the box opens to its result, whose blocks come one after
 * the other; the result is in the page from the first moment. Failed or stopped, what it leaves takes the work's place in a
 * fade. Over before it was shown: the result alone, at once. The focus, where it was on a button of the work, goes to what
 * it left.
 */
export function WorkState({ pending, done, work, children, doneText, className }) {
    const words = useMessages().status;
    const root = useRef(null);
    const running = useRef(null);
    const result = useRef(null);
    const was = useRef(pending);
    const said = doneText ?? words.finished;
    // As the work ends, before the browser draws it: the box still at the size it had, the focus still where it was.
    useLayoutEffect(() => {
        const ended = was.current && !pending;
        was.current = pending;
        if (!ended || !root.current || !running.current || !result.current)
            return;
        // First of all: the work is inert by now, and a browser may let go of the focus in it as soon as a size is read.
        const held = running.current.contains(document.activeElement);
        const fades = done ? HOLD * 1000 : 0;
        glideSize(root.current, 'height', sizeOf(running.current, 'height'), { delay: fades });
        comeInTurn(result.current, { y: done ? RISE : 0, delay: fades + HALF_GONE * 1000 });
        if (held)
            result.current.focus({ preventScroll: true });
        if (done)
            announce(said);
    }, [pending, done, said]);
    const box = cn(PAGE_STACK, className);
    return (_jsxs("div", { ref: root, className: "relative data-gliding:overflow-y-clip", children: [!pending && (_jsx("div", { ref: result, tabIndex: -1, className: cn(box, 'outline-none'), children: children })), _jsx(AnimatePresence, { initial: false, custom: done, children: pending && (_jsx(Work, { ref: running, className: box, children: work }, "work")) })] }));
}
/** The work as it runs, then, over, as it was last drawn: over its result, out of reach, until it has faded. */
function Work({ ref, className, children }) {
    const here = useIsPresent();
    const done = usePresenceData() === true;
    return (_jsx(motion.div, { ref: ref, "aria-hidden": here ? undefined : true, animate: { opacity: 1 }, exit: "over", variants: { over: (well) => ({ opacity: 0, transition: { ...motionTransitions.easeExit, delay: well ? HOLD : 0 } }) }, className: cn(!here && 'absolute inset-x-0 top-0 z-1'), children: _jsx("div", { inert: !here, className: className, children: _jsx(WorkEndedContext, { value: !here && done, children: children }) }) }));
}
