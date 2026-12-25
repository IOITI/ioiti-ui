import { jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils.js';
import { useStale } from './freshness-context.js';
import { useFormat, useMessages } from './locale-context.js';
/** How long a change keeps its tone, and how long it then takes to fade back. */
const HOLD = 600;
const FADE = 500;
/**
 * A figure that changes as it is watched (a price, a queue's length): each change shows in its tone a
 * moment, then fades back; a figure gone stale is muted. A fade, so it stays where motion is reduced. For a
 * signed amount, `SignedValue`; for a count whose digits move, `AnimatedNumber`.
 */
export function LiveValue({ value: given, format, stale: givenStale, flash = true, invert = false, staleLabel: givenStaleLabel, className, }) {
    const { formatNumber } = useFormat();
    const words = useMessages().status;
    const staleLabel = givenStaleLabel ?? words.stale;
    const { stale, says } = useStale(givenStale);
    const write = format ?? ((number) => formatNumber(number, Number.isInteger(number) ? 0 : 2));
    // NaN is no figure, as null: never equal to itself, it would be a new figure at every render, each asking
    // for another.
    const value = Number.isNaN(given) ? null : given;
    const [previous, setPrevious] = useState(value);
    const [change, setChange] = useState(null);
    const [fading, setFading] = useState(false);
    if (value !== previous) {
        setPrevious(value);
        if (flash && value !== null && previous !== null) {
            setChange({ up: value > previous, at: (change?.at ?? 0) + 1 });
            setFading(false);
        }
    }
    useEffect(() => {
        if (!change)
            return;
        const hold = setTimeout(() => setFading(true), HOLD);
        const done = setTimeout(() => {
            setChange(null);
            setFading(false);
        }, HOLD + FADE);
        return () => {
            clearTimeout(hold);
            clearTimeout(done);
        };
    }, [change]);
    const good = change && change.up !== invert;
    return (_jsxs("span", { className: cn('tabular-nums', stale && 'text-muted-foreground', 
        // The tone at once; then back, in a fade.
        change && !fading && !stale && (good ? 'text-positive' : 'text-negative'), change && fading ? 'transition-colors duration-500 ease-soft' : 'transition-none', className), children: [value === null ? '—' : write(value), says && _jsxs("span", { className: "sr-only", children: [" (", staleLabel, ")"] })] }));
}
