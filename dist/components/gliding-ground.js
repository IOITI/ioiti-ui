import { jsx as _jsx } from "react/jsx-runtime";
// The ground under the row of a list the pointer or the keys are on: one for the list, not one for each row, which goes
// from a row to the next where the eye follows it. The rows never move, nor wait for it. Shared by DropdownMenu,
// SelectMenu, MultiSelect, Combobox, SplitButton and SpotlightSearch. Internal.
import { motion } from 'framer-motion';
import { useLayoutEffect, useState } from 'react';
import { motionTransitions } from '../lib/motion-tokens.js';
import { cn } from '../lib/utils.js';
function placeOf(row, was) {
    if (!row?.isConnected)
        return null;
    const next = { row, y: row.offsetTop, height: row.offsetHeight, plain: row.dataset.tone === 'danger' };
    if (was && was.row === row && was.y === next.y && was.height === next.height && was.plain === next.plain)
        return was;
    return { ...next, glides: was !== null && was.row !== row };
}
export function GlidingGround({ row, as = 'div', className }) {
    const [place, setPlace] = useState(null);
    // Measured each time the list is drawn: a row is marked, or what is above it changed.
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the same place draws nothing again: it ends there
    useLayoutEffect(() => {
        const marked = row();
        // oxlint-disable-next-line react/set-state-in-effect -- where a row stands is known once it is drawn, not before
        setPlace((was) => placeOf(marked, was));
    });
    if (!place)
        return null;
    const Ground = as === 'li' ? motion.li : motion.div;
    return (_jsx(Ground, { "aria-hidden": true, 
        // In place at first, then from row to row.
        initial: false, animate: { y: place.y, height: place.height }, transition: place.glides ? motionTransitions.springSnappy : { duration: 0 }, className: cn(
        // Outlined where a browser forces its own colours, which draws no ground.
        'pointer-events-none absolute top-0 rounded-lg bg-surface-hover outline-1 -outline-offset-1 outline-transparent transition-colors', !place.plain && 'accent:bg-brand-soft', className) }));
}
