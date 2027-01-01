import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { useFollowEnd } from '../lib/follow-end.js';
import { STICKS_AT_FOOT, useSticksAtFoot } from '../lib/foot.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { PRESSABLE } from '../lib/recipes.js';
import { useForwardedRef } from '../lib/refs.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
/**
 * What is written as it is read, followed to its foot as it grows: an answer that streams, a job's steps. The reader who
 * scrolls up is left where they are, a "Latest" button at the foot of the view leading back. It goes around what grows,
 * within what scrolls (the page, a sheet, a frame of the page's own). For the lines of a log, a `LogViewer`.
 */
export function FollowEnd({ of, live = true, endLabel, className, children, ...box }) {
    const words = useMessages().layout;
    const { ref, away, toEnd } = useFollowEnd({ of, live });
    const [content, setContent] = useForwardedRef(ref);
    const foot = useRef(null);
    useSticksAtFoot(foot);
    return (_jsxs("div", { ...box, className: cn('relative', className), children: [_jsx("div", { ref: setContent, tabIndex: -1, className: "outline-none", children: children }), _jsx("div", { ref: foot, className: cn(STICKS_AT_FOOT, 'pointer-events-none z-10 flex h-0 items-end justify-center'), children: _jsx(AnimatePresence, { children: away && (_jsxs(motion.button, { type: "button", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeSoft, onClick: (event) => {
                            if (document.activeElement === event.currentTarget)
                                content.current?.focus({ preventScroll: true });
                            toEnd();
                        }, className: cn('pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-subtle hover:bg-surface-hover focus-ring', PRESSABLE), children: [_jsx(ArrowDown, { className: "size-3.5", "aria-hidden": true }), endLabel ?? words.latest] })) }) })] }));
}
