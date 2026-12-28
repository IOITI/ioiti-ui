import { jsx as _jsx } from "react/jsx-runtime";
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motionEntrances } from '../lib/motion-recipes.js';
import { TOOLTIP } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { Kbd } from './Kbd.js';
/** How long Alt is held before the keys show: a combination of the application's, or of the system's, is pressed sooner. */
const HELD_MS = 400;
/** How far a key stands out of the corner of its control, how far over it, clear of its words, and how near the window's edge. */
const OUT = 8;
const OVER = 7;
const EDGE = 4;
/** The controls that have a key and would answer it now, each with its keys. */
function keyed(registry) {
    const found = new Map();
    for (const { id, control, keys } of registry.answering()) {
        const known = found.get(control);
        if (known)
            known.keys.push(keys);
        else
            found.set(control, { id, control, keys: [keys] });
    }
    return [...found.values()];
}
/** Whether a control is in sight at this place: not scrolled away, nor under something else. */
function isInSight(control, { left, top, width, height }) {
    const at = document.elementFromPoint?.(left + width / 2, top + height / 2);
    return at === undefined || (at !== null && (control.contains(at) || at.contains(control)));
}
/**
 * The keys of the buttons in sight, each at the corner of its own while Alt is held (IoitiProvider draws it): for the eye
 * alone, a screen reader being told each button's key with its name. Not while text is typed, where Alt writes. Internal.
 */
export function KeysShown({ registry }) {
    const [shown, setShown] = useState([]);
    const boxes = useRef(new Map());
    useEffect(() => {
        let wait;
        let there = false;
        const hide = () => {
            clearTimeout(wait);
            if (there)
                setShown([]);
            there = false;
        };
        const onKeyDown = (event) => {
            if (event.key === 'Alt' && event.repeat)
                return;
            hide();
            if (event.key !== 'Alt' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey)
                return;
            wait = setTimeout(() => {
                const found = keyed(registry);
                there = found.length > 0;
                if (there)
                    setShown(found);
            }, HELD_MS);
        };
        const onKeyUp = (event) => {
            if (event.key !== 'Alt')
                return;
            // Let go of, it opens a browser's menu on Windows: not once it has shown the keys.
            if (there)
                event.preventDefault();
            hide();
        };
        const heard = new AbortController();
        const options = { signal: heard.signal, capture: true };
        window.addEventListener('keydown', onKeyDown, options);
        window.addEventListener('keyup', onKeyUp, options);
        window.addEventListener('pointerdown', hide, options);
        window.addEventListener('blur', hide, options);
        return () => {
            heard.abort();
            clearTimeout(wait);
        };
    }, [registry]);
    // Each follows its control for as long as it shows: the page may scroll, and what is in it move.
    useLayoutEffect(() => {
        if (shown.length === 0)
            return;
        let frame = 0;
        const place = () => {
            const places = shown.map(({ id, control }) => {
                const box = boxes.current.get(id);
                const at = control.getBoundingClientRect();
                return { box, at, width: box?.offsetWidth ?? 0, height: box?.offsetHeight ?? 0, inSight: isInSight(control, at) };
            });
            for (const { box, at, width, height, inSight } of places) {
                if (!box)
                    continue;
                const left = Math.min(at.right + OUT, window.innerWidth - EDGE) - width;
                const top = Math.max(at.top + OVER - height, EDGE);
                box.style.translate = `${Math.max(left, EDGE)}px ${top}px`;
                box.style.visibility = inSight ? '' : 'hidden';
            }
            frame = requestAnimationFrame(place);
        };
        place();
        return () => cancelAnimationFrame(frame);
    }, [shown]);
    if (typeof document === 'undefined')
        return null;
    return createPortal(_jsx(AnimatePresence, { children: shown.map(({ id, keys }) => (_jsx("div", { ref: (box) => {
                if (box)
                    boxes.current.set(id, box);
                else
                    boxes.current.delete(id);
            }, "aria-hidden": true, "data-slot": "key-shown", className: "pointer-events-none fixed left-0 top-0 z-[60]", children: _jsx(motion.div, { ...motionEntrances.tooltip('top'), className: cn(TOOLTIP, 'flex items-center gap-1 rounded-md p-0.5'), children: keys.map((each) => (_jsx(Kbd, { keys: each }, each))) }) }, id))) }), document.body);
}
