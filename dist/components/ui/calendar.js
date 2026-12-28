"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
// ioiti-ui: held by its caller or by itself, as every control (useControllableState): its own copy is gone.
import { useControllableState } from "../../lib/controllable.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { PRESSABLE } from "../../lib/recipes.js";
import { cn } from "../../lib/utils.js";
import { useLocale, useMessages } from "../locale-context.js";
// ioiti-ui: the design's spring for what moves within a layer (springSnappy), not one written here.
const spring = motionTransitions.springSnappy;
const slide = {
    enter: (d) => ({ x: d * 24, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d) => ({ x: d * -24, opacity: 0 }),
};
/* ── date helpers (no dependencies) ── */
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => {
    const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
};
const isSameDay = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const isSameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const EMPTY = { from: null, to: null };
const toRange = (v) => v === undefined ? undefined : v === null ? EMPTY : v instanceof Date ? { from: v, to: null } : v;
export function Calendar(props) {
    const { defaultMonth, minDate, maxDate, isDateDisabled, className } = props;
    // ioiti-ui: the provider's locale, first day of the week and words (IoitiProvider) where the props give none:
    // EasyUI's weeks started on Sunday, its names were the browser's and its words English.
    const preferred = useLocale();
    const words = useMessages().date;
    const locale = props.locale ?? preferred.locale;
    const weekStartsOn = props.weekStartsOn ?? preferred.weekStartsOn;
    const isRange = props.mode === "range";
    const uid = React.useId();
    const [selected, setSelected] = useControllableState(toRange(props.value), toRange(props.defaultValue) ?? EMPTY, (next) => {
        if (props.mode === "range")
            props.onChange?.(next);
        else
            props.onChange?.(next.from);
    });
    const { from, to } = selected;
    const today = React.useMemo(() => startOfDay(new Date()), []);
    const [view, setView] = React.useState(() => {
        const base = defaultMonth ?? from ?? today;
        return new Date(base.getFullYear(), base.getMonth(), 1);
    });
    const [dir, setDir] = React.useState(1);
    const [focus, setFocus] = React.useState(from ?? today);
    const [hover, setHover] = React.useState(null);
    // ioiti-ui: the month a day was last chosen in, whose band then grows; and whether a finger did, which hovers nothing.
    const [chosenIn, setChosenIn] = React.useState(null);
    const byTouch = React.useRef(false);
    const gridRef = React.useRef(null);
    const shouldFocus = React.useRef(false);
    const min = minDate ? startOfDay(minDate) : null;
    const max = maxDate ? startOfDay(maxDate) : null;
    const disabled = (d) => (!!min && d < min) || (!!max && d > max) || !!isDateDisabled?.(d);
    const y = view.getFullYear();
    const m = view.getMonth();
    const canPrev = !min || new Date(y, m, 0) >= min;
    const canNext = !max || new Date(y, m + 1, 1) <= max;
    const go = (target, direction) => {
        setDir(direction ?? (target > view ? 1 : -1));
        setView(new Date(target.getFullYear(), target.getMonth(), 1));
    };
    const monthFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }), [locale]);
    const dayFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "full" }), [locale]);
    const weekdays = React.useMemo(() => {
        const f = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
        // 1 Aug 2021 is a Sunday
        return Array.from({ length: 7 }, (_, i) => f.format(new Date(2021, 7, 1 + ((weekStartsOn + i) % 7))));
    }, [locale, weekStartsOn]);
    const dim = new Date(y, m + 1, 0).getDate();
    const offset = (new Date(y, m, 1).getDay() - weekStartsOn + 7) % 7;
    const cells = Array.from({ length: 42 }, (_, i) => {
        const n = i - offset + 1;
        return n < 1 || n > dim ? null : new Date(y, m, n);
    });
    const tabDate = isSameMonth(focus, view) ? focus : new Date(y, m, 1);
    const pick = (d) => {
        if (disabled(d))
            return;
        setFocus(d);
        setChosenIn(y * 12 + m);
        if (!isRange)
            setSelected({ from: d, to: null });
        else if (!from || to || d < from)
            setSelected({ from: d, to: null });
        else
            setSelected({ from, to: d });
    };
    const rangeEnd = isRange && from ? (to ?? (hover && hover > from ? hover : null)) : null;
    const onKeyDown = (e) => {
        const el = e.target.closest("[data-date]");
        if (!el)
            return;
        const [yy, mm, dd] = el.dataset.date.split("-").map(Number);
        const cur = new Date(yy, mm - 1, dd);
        const col = (cur.getDay() - weekStartsOn + 7) % 7;
        let next = null;
        if (e.key === "ArrowLeft")
            next = addDays(cur, -1);
        else if (e.key === "ArrowRight")
            next = addDays(cur, 1);
        else if (e.key === "ArrowUp")
            next = addDays(cur, -7);
        else if (e.key === "ArrowDown")
            next = addDays(cur, 7);
        else if (e.key === "Home")
            next = addDays(cur, -col);
        else if (e.key === "End")
            next = addDays(cur, 6 - col);
        else if (e.key === "PageUp")
            next = addMonths(cur, e.shiftKey ? -12 : -1);
        else if (e.key === "PageDown")
            next = addMonths(cur, e.shiftKey ? 12 : 1);
        if (!next)
            return;
        e.preventDefault();
        if (min && next < min)
            next = min;
        if (max && next > max)
            next = max;
        shouldFocus.current = true;
        setFocus(next);
        if (!isSameMonth(next, view))
            go(next);
    };
    React.useEffect(() => {
        if (!shouldFocus.current)
            return;
        shouldFocus.current = false;
        gridRef.current?.querySelector(`[data-date="${dayKey(focus)}"]`)?.focus();
    }, [focus, view]);
    const isInBand = (d) => isRange && !!from && !!rangeEnd && !isSameDay(from, rangeEnd) && d >= from && d <= rangeEnd;
    // ioiti-ui: the range is one band a week, behind its days, in the accent where the theme has one (accent:). It grows to
    // the day chosen, and from its start in a week it comes to; under the pointer, it is there at once.
    const band = (week) => {
        const first = week.findIndex((d) => d !== null && isInBand(d));
        if (first === -1)
            return null;
        const days = week.filter((d) => d !== null && isInBand(d)).length;
        return (_jsx("span", { "aria-hidden": true, "data-band": "", className: cn("absolute inset-y-0 w-(--band) rounded-lg bg-surface-hover accent:bg-brand-soft", !(hover && from && !to) && "motion-safe:transition-[left,width] motion-safe:duration-200 ease-soft", chosenIn === y * 12 + m && !hover && "motion-safe:starting:w-0"), style: { left: `${first * 2.25}rem`, "--band": `${days * 2.25}rem` } }));
    };
    return (_jsxs("div", { className: cn("w-fit select-none p-3", className), children: [_jsxs("div", { className: "mb-2 flex h-8 items-center gap-1", children: [_jsx(NavButton, { label: words.previousMonth, disabled: !canPrev, onClick: () => go(addMonths(view, -1), -1), children: _jsx(ChevronLeft, { className: "size-4" }) }), _jsx("div", { className: "relative h-5 flex-1 overflow-hidden text-center text-sm font-medium text-foreground", children: _jsx(AnimatePresence, { initial: false, custom: dir, children: _jsx(motion.span, { custom: dir, variants: slide, initial: "enter", animate: "center", exit: "exit", transition: spring, "aria-live": "polite", className: "absolute inset-0", children: monthFmt.format(view) }, y * 12 + m) }) }), _jsx(NavButton, { label: words.nextMonth, disabled: !canNext, onClick: () => go(addMonths(view, 1), 1), children: _jsx(ChevronRight, { className: "size-4" }) })] }), _jsx("div", { className: "flex", "aria-hidden": true, children: weekdays.map((w, i) => (_jsx("div", { className: "grid h-8 w-9 place-items-center text-xs text-muted-foreground", children: w }, i))) }), _jsx("div", { className: "-m-1 overflow-hidden p-1", children: _jsx("div", { ref: gridRef, role: "grid", "aria-label": monthFmt.format(view), onKeyDown: onKeyDown, onMouseLeave: () => setHover(null), onPointerDownCapture: (e) => {
                        byTouch.current = e.pointerType === "touch";
                    }, className: "relative h-[216px]", children: _jsx(AnimatePresence, { initial: false, custom: dir, children: _jsx(motion.div, { custom: dir, variants: slide, initial: "enter", animate: "center", exit: "exit", transition: spring, className: "absolute inset-0", children: Array.from({ length: 6 }, (_, r) => (_jsxs("div", { role: "row", className: "relative flex", children: [band(cells.slice(r * 7, r * 7 + 7)), cells.slice(r * 7, r * 7 + 7).map((d, col) => {
                                        if (!d)
                                            return _jsx("div", { role: "gridcell", className: "h-9 w-9" }, col);
                                        const isStart = isSameDay(d, from);
                                        const isEnd = !isStart && isRange && isSameDay(d, to);
                                        const picked = isStart || isEnd;
                                        const inBand = isInBand(d);
                                        const off = disabled(d);
                                        const isToday = isSameDay(d, today);
                                        return (_jsx("div", { role: "gridcell", "aria-selected": picked || inBand, className: cn("relative h-9 w-9"), children: _jsxs("button", { type: "button", "data-date": dayKey(d), tabIndex: isSameDay(d, tabDate) ? 0 : -1, "aria-label": dayFmt.format(d), "aria-disabled": off || undefined, "aria-current": isToday ? "date" : undefined, onClick: () => pick(d), onMouseEnter: () => {
                                                    if (!byTouch.current)
                                                        setHover(d);
                                                }, className: cn(
                                                // ioiti-ui: the design's focus ring alone (design.css), not one of its own beside it.
                                                "relative grid size-9 cursor-pointer place-items-center rounded-lg text-sm tabular-nums outline-none transition-colors", picked ? "text-primary-foreground accent:text-brand-foreground" : "text-foreground", !picked && !off && (inBand ? "hover:bg-current/10" : "hover:bg-surface-hover"), "aria-disabled:cursor-not-allowed aria-disabled:opacity-50"), children: [picked && (_jsx(motion.span, { layoutId: isRange ? `${uid}-${isStart ? "start" : "end"}` : `${uid}-sel`, transition: spring, className: "absolute inset-0 rounded-lg bg-primary accent:bg-brand" })), _jsx("span", { className: "relative", children: d.getDate() }), isToday && !picked && (_jsx("span", { className: "absolute bottom-1 size-1 rounded-full bg-muted-foreground accent:bg-brand" }))] }) }, col));
                                    })] }, r))) }, y * 12 + m) }) }) })] }));
}
function NavButton({ label, disabled, onClick, children, }) {
    return (_jsx("button", { type: "button", "aria-label": label, disabled: disabled, onClick: onClick, className: cn("grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition enabled:hover:bg-surface-hover enabled:hover:text-foreground", PRESSABLE), children: children }));
}
