import { jsx as _jsx } from "react/jsx-runtime";
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { useCallback, useRef } from 'react';
import { HALF_GONE } from '../lib/crossing.js';
import { useGlidingHeight } from '../lib/gliding-height.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { cn } from '../lib/utils.js';
import { Region } from './Region.js';
/** How far from its place a view starts, on the side it is on, in pixels: as a page beside another. */
const BESIDE = 14;
const COMES = { ...motionTransitions.easeSoft, delay: HALF_GONE };
/**
 * A box of which one view at a time is shown (a tab's, a step's), and which goes from one to the next: the next comes from
 * the side it is on as the other fades, without waiting for it, and the box glides to its height. What it shows is in the
 * page, and in use, from the first moment; what leaves is out of reach.
 */
export function Passage({ of, way, children, ...box }) {
    const frame = useRef(null);
    // The one shown: not the one that leaves, which React lets go of after the other has come.
    const view = useRef(null);
    const shown = useCallback((element) => {
        view.current = element;
        return () => {
            if (view.current === element)
                view.current = null;
        };
    }, []);
    useGlidingHeight(frame, view, { of });
    return (_jsx("div", { ...box, children: _jsx("div", { ref: frame, className: "relative data-gliding:overflow-y-clip", children: _jsx(AnimatePresence, { initial: false, children: _jsx(View, { ref: shown, way: way, children: children }, of) }) }) }));
}
function View({ ref, way, children }) {
    const here = useIsPresent();
    return (_jsx(motion.div, { ref: ref, "aria-hidden": here ? undefined : true, inert: !here, initial: { opacity: 0, x: way * BESIDE }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: COMES, 
        // Leaving, it stays where it was, over the box as it is by then, and is cut at its edge.
        className: cn(!here && 'absolute inset-0 overflow-y-clip'), children: _jsx(Region, { children: children }) }));
}
