import { jsx as _jsx } from "react/jsx-runtime";
import { useReducedMotionConfig } from 'framer-motion';
import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { wayBetween } from '../lib/figure.js';
import { answersAnother } from '../lib/live-rows.js';
import { numberSymbolsOf } from '../lib/locale.js';
import { DIGITS_MS, moveDigits } from '../lib/moving-digits.js';
import { listenAbsence } from '../lib/watched-time.js';
import { EarlierContext, FreshnessContext, MovesContext } from './freshness-context.js';
import { useLocale } from './locale-context.js';
import { DrawnFigureContext } from './since-seen.js';
/**
 * A figure as text, whose digits that changed move where what holds it says so (`MovesContext`): from below as it rises,
 * from above as it falls; those that changed while the tab was hidden, as it is come back to. Plain text before and after, in
 * the digits it has around it. Not one of the package's exports.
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
    const drawn = useContext(DrawnFigureContext);
    const host = useRef(null);
    const shown = useRef({ text, earlier, at, since: -Infinity });
    const end = useRef(undefined);
    useLayoutEffect(() => drawn?.({ text, earlier, at }), [drawn, text, earlier, at]);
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
    // Changed while nobody saw it (a stream goes on in a hidden tab): it moves once it is seen, from what it was.
    useEffect(() => {
        let seen = shown.current.text;
        const stop = listenAbsence({
            left: () => (seen = shown.current.text),
            back: (since) => {
                const now = shown.current.text;
                const way = since === null || still || !host.current ? 0 : wayBetween(seen, now, numberSymbolsOf(locale).decimal);
                if (way === 0)
                    return;
                end.current?.();
                end.current = moveDigits(host.current, seen, way);
            },
        });
        return stop;
    }, [still, locale]);
    useEffect(() => () => end.current?.(), []);
    // A box of its own line, for what is drawn over it to stand on the same one.
    return (_jsx("span", { ref: host, className: "relative inline-block", children: _jsx("span", { children: text }) }));
}
