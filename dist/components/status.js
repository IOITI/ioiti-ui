import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Fragment, useContext, useLayoutEffect, useRef, useState } from 'react';
import { toneOf } from '../lib/format.js';
import { blocksOf, LAST, STEP } from '../lib/in-turn.js';
import { isMotionReduced } from '../lib/motion.js';
import { cn } from '../lib/utils.js';
import { useDescribeError } from './error-context.js';
import { AskedAgainContext, EarlierContext, FreshnessContext, StaleContext, useFreshness, useStale } from './freshness-context.js';
import { Glides } from './Glides.js';
import { useFormat, useMessages } from './locale-context.js';
import { MovingFigure } from './MovingFigure.js';
import { PanelBodyContext } from './panel-body-context.js';
import { Region } from './Region.js';
import { Alert, AlertDescription, AlertTitle } from './ui/alert.js';
import { AnimatedNumber } from './ui/animated-number.js';
import { Badge } from './ui/badge.js';
import { Button } from './ui/button.js';
import { Skeleton } from './ui/skeleton.js';
import { Unfold } from './Unfold.js';
const HEALTH_TONE = {
    ok: 'success',
    warning: 'warning',
    down: 'danger',
    unknown: 'neutral',
    disabled: 'neutral',
};
// A state's word in the catalogue (`status`).
const HEALTH_WORD = {
    ok: 'healthOk',
    warning: 'healthWarning',
    down: 'healthDown',
    unknown: 'healthUnknown',
    disabled: 'healthDisabled',
};
/**
 * A state: always a word next to the colour, never the colour alone; the provider's language's ("Up", "Degraded",
 * "Down", "Unknown", "Disabled") unless `label` says another.
 */
export function StatusBadge({ status, label }) {
    const words = useMessages().status;
    return (_jsx(Badge, { tone: HEALTH_TONE[status], dot: status !== 'disabled', children: label ?? words[HEALTH_WORD[status]] }));
}
const TONE_TEXT = {
    positive: 'text-positive',
    negative: 'text-negative',
    neutral: 'text-foreground/80',
};
/**
 * A gain or a loss, a change: signed, so the sign carries the meaning and the colour repeats it. Written as the
 * provider's locale writes an amount or a percentage ("+€12.40"; "+12,40 €" in French).
 */
export function SignedValue({ value, kind, currency, className, animate, stale: givenStale, staleLabel: givenStaleLabel, }) {
    const { formatMoney, formatPercent } = useFormat();
    const { stale, says } = useStale(givenStale);
    const words = useMessages().status;
    const staleLabel = givenStaleLabel ?? words.stale;
    const text = kind === 'money' ? formatMoney(value, currency ?? 'EUR', true) : formatPercent(value, true);
    const tone = stale ? 'text-muted-foreground' : TONE_TEXT[toneOf(value)];
    const said = says && _jsxs("span", { className: "sr-only", children: [" (", staleLabel, ")"] });
    if (animate && typeof value === 'number' && Number.isFinite(value)) {
        // The number first in both cases: it is not drawn again, the change it was making lost, as it goes stale.
        return (_jsxs(_Fragment, { children: [_jsx(AnimatedNumber, { value: value, text: text, className: cn('whitespace-nowrap', tone, className) }), said] }));
    }
    return (_jsxs("span", { className: cn('whitespace-nowrap tabular-nums transition-colors duration-300', tone, className), children: [animate === false ? text : _jsx(MovingFigure, { children: text }), said] }));
}
const REVEAL = 'animate-reveal';
/** *element* fades in (the motion's `animate-reveal`), then keeps no trace of it. */
function reveal(element) {
    if (element.classList.contains(REVEAL))
        return;
    element.classList.add(REVEAL);
    const done = (event) => {
        if (event.target !== element)
            return; // one of its own children's animations
        element.classList.remove(REVEAL);
        if (element instanceof HTMLElement)
            element.style.animationDelay = '';
        element.removeEventListener('animationend', done);
        element.removeEventListener('animationcancel', done);
    };
    element.addEventListener('animationend', done);
    element.addEventListener('animationcancel', done);
}
/** *blocks* fade in one after the other, as a page's do; the fifth and those after it together. */
function revealInTurn(blocks) {
    // What lays nothing out, or only holds others, is what it holds.
    const [only] = blocks;
    const each = blocks.length === 1 && only.parentElement ? blocksOf(only.parentElement).filter((block) => only.contains(block)) : blocks;
    (each.length > 0 ? each : blocks).forEach((block, index) => {
        if (block instanceof HTMLElement && !isMotionReduced())
            block.style.animationDelay = index ? `${Math.min(index, LAST) * STEP}ms` : '';
        reveal(block);
    });
}
/**
 * While *waiting*, watches the element the skeleton is in: what is put there as the skeleton's *marker* leaves
 * it, in the same commit, fades in. Nothing wraps it: the page's own spacing (a column's gaps and margins, a
 * grid's cells) applies to it as it arrives as to what was there from the start.
 */
function useRevealOfWhatReplaces(marker, waiting) {
    const unmounted = useRef(false);
    // Declared first: on unmount its cleanup runs first, and the watch below then ends with nothing revealed.
    useLayoutEffect(() => {
        unmounted.current = false;
        return () => {
            unmounted.current = true;
        };
    }, []);
    useLayoutEffect(() => {
        const node = marker.current;
        const parent = waiting ? node?.parentNode : null;
        if (!node || !parent || typeof MutationObserver === 'undefined')
            return;
        const observer = new MutationObserver((records) => void handle(records));
        /** Reveals what replaced the skeleton, once its marker left; false while it waits still. */
        function handle(records) {
            // A change of another part of the page: this skeleton still waits.
            if (!records.some((record) => Array.from(record.removedNodes).includes(node)))
                return false;
            observer.disconnect();
            revealInTurn(records.flatMap((record) => Array.from(record.addedNodes)).filter((added) => added instanceof Element && added.isConnected));
            return true;
        }
        observer.observe(parent, { childList: true });
        return () => {
            if (unmounted.current) {
                observer.disconnect();
                return;
            }
            // The wait ended: what replaces the skeleton is in the page already (React puts a component's children
            // before its effects end), and its records wait to be read. Else the watch's own callback reads them.
            if (!handle(observer.takeRecords()))
                window.setTimeout(() => observer.disconnect(), 1000);
        };
    }, [marker, waiting]);
}
/** How long the parts of a QueryState take to dim, or to clear, in milliseconds: `duration-200`, and a frame or two. */
const DIMMING_MS = 240;
/**
 * The parts of *box* dim, and clear, in a fade: a quick answer is no blink. For that time alone they take the transition of
 * their strength (`data-dimming`), over one of their own, which they have again after. Nothing is drawn again for it.
 */
function useDimming(box, dimmed) {
    const was = useRef(dimmed);
    useLayoutEffect(() => {
        if (was.current === dimmed)
            return;
        was.current = dimmed;
        const element = box.current;
        if (!element)
            return;
        element.setAttribute('data-dimming', '');
        const timer = setTimeout(() => element.removeAttribute('data-dimming'), DIMMING_MS);
        return () => clearTimeout(timer);
    }, [box, dimmed]);
}
const DIMMING = 'data-dimming:*:transition-opacity data-dimming:*:duration-200 data-dimming:*:ease-fast';
/**
 * Loading and failure states shared by the pages. Given a query (or several), it reads their states from them and
 * hands their data to its children; or the states are given by hand. A failed refresh never blanks what is on screen,
 * and a query's earlier answer is dimmed (and said busy) while the next comes. What arrives where a skeleton was
 * fades in (animate-reveal); what is there from the start is shown as it is. Its box lays nothing out unless the page
 * gives it classes that do (`className`): what it shows keeps its place among the page's (a column's gaps, a grid's
 * cells). Its failures are said in the provider's language, the error itself as the application says it
 * (IoitiProvider's `describeError`).
 */
export function QueryState({ query, queries, every, isPending = false, error: givenError = null, hasData: givenData = false, skeleton, empty, isEmpty, children, className, }) {
    const words = useMessages().status;
    const describe = useDescribeError();
    const asked = query ? [query] : queries ? queries : null;
    const failed = asked ? asked.filter((each) => each.error != null) : [];
    const error = asked ? (failed[0]?.error ?? null) : givenError;
    const hasData = asked ? asked.every((each) => each.data !== undefined) : givenData;
    const waiting = asked ? !hasData && error == null && asked.some((each) => each.isPending) : isPending && !hasData;
    const refreshing = asked !== null && hasData && asked.some((each) => each.isPlaceholderData);
    const marker = useRef(null);
    useRevealOfWhatReplaces(marker, waiting);
    const box = useRef(null);
    useDimming(box, refreshing);
    // What it tells the figures it holds; what is told around it, where it asks nothing again.
    const asksAgain = asked !== null && Boolean(every);
    const fresh = useFreshness(asksAgain ? { queries: asked, every } : undefined);
    const [askedAgain, setAskedAgain] = useState(asksAgain);
    if (asksAgain && !askedAgain)
        setAskedAgain(true);
    const staleAround = useContext(StaleContext);
    const earlierAround = useContext(EarlierContext);
    const data = (query ? query.data : asked?.map((each) => each.data));
    const holdsNothing = hasData && (isEmpty ? isEmpty(data) : query !== undefined && Array.isArray(data) && data.length === 0);
    const retry = failed.some((each) => each.refetch)
        ? () => {
            for (const each of failed)
                each.refetch?.();
        }
        : undefined;
    const showsEmpty = holdsNothing && empty !== undefined;
    // From none to some, or back: what comes fades in too.
    const showedEmpty = useRef({ waiting, showsEmpty });
    useLayoutEffect(() => {
        const before = showedEmpty.current;
        showedEmpty.current = { waiting, showsEmpty };
        if (!waiting && !before.waiting && before.showsEmpty !== showsEmpty && box.current)
            revealInTurn([...box.current.children]);
    }, [waiting, showsEmpty]);
    // Its box lays nothing out: the panel it is in glides to the height of what comes.
    const panel = useContext(PanelBodyContext);
    const glides = _jsx(Glides, { box: panel, of: waiting ? 'skeleton' : showsEmpty ? 'empty' : 'data' }, "glides");
    const content = waiting ? (_jsxs(_Fragment, { children: [glides, _jsx("template", { ref: marker }, "marker"), _jsx(Fragment, { children: skeleton ?? _jsx(Skeleton, { className: "h-40 w-full rounded-2xl" }) }, "skeleton")] })) : (_jsxs(_Fragment, { children: [glides, _jsx(Unfold, { children: error != null && (_jsxs(Alert, { tone: "danger", role: "alert", action: retry && (_jsx(Button, { variant: "outline", size: "sm", onClick: retry, children: words.tryAgain })), children: [_jsx(AlertTitle, { children: hasData ? words.refreshFailed : words.loadFailed }), _jsx(AlertDescription, { children: describe(error) })] })) }, "error"), hasData && (_jsx(Region, { children: showsEmpty ? empty : typeof children === 'function' ? children(data) : children }, "data"))] }));
    // The states given by hand: as before, nothing around what it shows, unless the page asks for a box.
    if (!asked && className === undefined)
        return content;
    // A query's: one box, there in every state so that nothing in it is drawn again when the state changes (a table's
    // paging, a chart's zoom), and that dims its parts while the next answer comes. It lays nothing out (`contents`)
    // unless the page's classes give it another display, which drops `contents` as they merge.
    return (_jsx("div", { ref: box, className: cn('contents', DIMMING, className, refreshing && '*:opacity-60'), "aria-busy": refreshing || undefined, children: _jsx(FreshnessContext, { value: fresh, children: _jsx(EarlierContext, { value: refreshing || earlierAround, children: _jsx(AskedAgainContext, { value: askedAgain, children: _jsx(StaleContext, { value: every ? fresh !== null && fresh.stale && 'say' : staleAround, children: content }) }) }) }) }));
}
