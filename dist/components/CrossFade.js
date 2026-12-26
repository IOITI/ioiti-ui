import { jsx as _jsx } from "react/jsx-runtime";
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { HALF_GONE } from '../lib/crossing.js';
import { motionTransitions } from '../lib/motion-tokens.js';
const COMES = { ...motionTransitions.easeSoft, delay: HALF_GONE };
/**
 * What becomes something else in its place: a status its next one, a title another. What was there from the start is simply
 * there. What it stands in is positioned (`relative`): the one that leaves stays where it was, out of what is laid out.
 */
export function CrossFade({ of, className, children }) {
    return (_jsx(AnimatePresence, { mode: "popLayout", initial: false, children: _jsx(Shown, { className: className, children: children }, of) }));
}
function Shown({ ref, className, children }) {
    // Leaving, it is no longer read: in a live region, what comes is said alone.
    const here = useIsPresent();
    return (_jsx(motion.div, { ref: ref, "aria-hidden": here ? undefined : true, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: COMES, className: className, children: children }));
}
