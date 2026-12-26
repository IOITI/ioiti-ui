import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { announce } from '../lib/announce.js';
import { cn } from '../lib/utils.js';
import { useFreshness } from './freshness-context.js';
import { LiveDot } from './LiveDot.js';
import { useMessages } from './locale-context.js';
import { RelativeTime } from './RelativeTime.js';
const DOT = {
    waiting: 'text-muted-foreground',
    live: 'text-positive',
    late: 'text-muted-foreground',
    cut: 'text-warning',
};
/**
 * Whether what a page shows is live: a dot that beats once for each answer of its server. Once two answers are missing it
 * is grey and says how old the figures are; after six, a failure, no network or a stream closed, that they are cut off,
 * which a screen reader hears, as it does their return. Time spent with the tab hidden is not counted.
 */
export function Freshness({ label, className, ...source }) {
    const words = useMessages().status;
    const given = Object.values(source).some((each) => each !== undefined);
    const fresh = useFreshness(given ? source : undefined);
    const state = fresh?.state;
    const cut = useRef(false);
    useEffect(() => {
        if (state === 'cut' && !cut.current)
            announce(words.cutOffSaid({ label }));
        if (state === 'live' && cut.current)
            announce(words.liveAgain({ label }));
        if (state === 'cut' || state === 'live')
            cut.current = state === 'cut';
    }, [state, label, words]);
    if (!fresh || !state)
        return null;
    return (_jsxs("span", { "data-freshness": state, className: cn('inline-flex items-center gap-2 text-xs text-muted-foreground', className), children: [_jsx(LiveDot, { beat: fresh.at, still: state !== 'live', className: DOT[state] }), label && _jsxs("span", { className: "sr-only", children: [label, ","] }), state === 'live' && _jsx("span", { className: "font-medium", children: words.live }), state === 'cut' && _jsx("span", { className: "font-medium text-warning", children: words.cutOff }), state !== 'live' && fresh.at !== null && (_jsx("span", { className: cn(state === 'waiting' && 'animate-reveal [animation-delay:400ms]'), children: _jsx(RelativeTime, { value: fresh.at, past: true }) }))] }));
}
