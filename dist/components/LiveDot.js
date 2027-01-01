import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useBeat } from '../lib/beat.js';
import { cn } from '../lib/utils.js';
/**
 * The dot beside "Live": it beats once for each answer, where a dot that pulses for ever would say the same of a server
 * that stopped. Hidden from screen readers: a word says it beside it. Not one of the package's exports.
 */
export function LiveDot({ beat, still = false, className }) {
    const { beating, onAnimationEnd } = useBeat(beat, still);
    return (_jsxs("span", { "aria-hidden": true, className: cn('relative inline-flex size-2 shrink-0', className), children: [beating && (_jsx("span", { "data-beat": true, className: "absolute inset-0 rounded-full bg-current opacity-0 motion-safe:animate-beat", onAnimationEnd: onAnimationEnd })), _jsx("span", { className: "relative size-2 rounded-full bg-current" })] }));
}
