import { jsx as _jsx } from "react/jsx-runtime";
import { useReducedMotionConfig } from 'framer-motion';
import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { wayBetween } from '../lib/figure.js';
import { answersAnother } from '../lib/live-rows.js';
import { numberSymbolsOf } from '../lib/locale.js';
import { DIGITS_MS, moveDigits } from '../lib/moving-digits.js';
import { EarlierContext, FreshnessContext, MovesContext } from './freshness-context.js';
import { useLocale } from './locale-context.js';
/**
 * A figure as text, whose digits that changed move where what holds it says so (`MovesContext`): from below as it rises,
 * from above as it falls. Plain text before and after, in the digits it has around it. Not one of the package's exports.
 */
export function MovingFigure({ children }) {
    const moves = useContext(MovesContext);
    if (!moves || (typeof children !== 'string' && typeof children !== 'number'))
        return children;
    return _jsx(MovingText, { text: String(children) });
}
function MovingText({ text }) {
    const { locale } = useLocale();
    const still = useReducedMotionConfig() ?? false;
    const earlier = useContext(EarlierContext);
    const at = useContext(FreshnessContext)?.at;
    const host = useRef(null);
    const shown = useRef({ text, earlier, at, since: -Infinity });
    const end = useRef(undefined);
    useLayoutEffect(() => {
        const before = shown.current;
        if (text === before.text) {
            shown.current = { ...before, earlier, at };
            return;
        }
        const now = performance.now();
        shown.current = { text, earlier, at, since: now };
        end.current?.();
        end.current = undefined;
        // One that changes faster than it moves would run behind its value, and what the reader asked for is made at once.
        if (still || !host.current || now - before.since < DIGITS_MS || answersAnother({ earlier, at }, before))
            return;
        const way = wayBetween(before.text, text, numberSymbolsOf(locale).decimal);
        if (way !== 0)
            end.current = moveDigits(host.current, before.text, way);
    }, [text, earlier, at, still, locale]);
    useEffect(() => () => end.current?.(), []);
    // A box of its own line, for what is drawn over it to stand on the same one.
    return (_jsx("span", { ref: host, className: "relative inline-block", children: _jsx("span", { children: text }) }));
}
