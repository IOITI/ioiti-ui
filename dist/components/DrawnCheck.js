import { jsx as _jsx } from "react/jsx-runtime";
import { motion, useReducedMotionConfig } from 'framer-motion';
import { motionTransitions } from '../lib/motion-tokens.js';
/**
 * A check drawn as something is done (saved, copied, sent): its short stroke, then its long one, as a hand does, in 320 ms;
 * there at once where motion is reduced. For the eye alone: what it says is in words beside it, or announced.
 */
export function DrawnCheck({ className, delay = 0, still = false }) {
    const reduced = useReducedMotionConfig();
    return (_jsx("svg", { "aria-hidden": true, width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className: className, children: _jsx(motion.path, { d: "M4 12l5 5L20 6", initial: reduced || still ? false : { pathLength: 0 }, animate: { pathLength: 1 }, transition: { ...motionTransitions.easeSoft, delay } }) }));
}
