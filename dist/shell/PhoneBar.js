import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from 'framer-motion';
import { ChevronLeft, House, Menu as MenuIcon, Search, X } from 'lucide-react';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLinkComponent } from '../components/link-context.js';
import { useMessages } from '../components/locale-context.js';
import { PhoneBarContext } from '../components/phone-bar-context.js';
import { useShortcut } from '../components/shortcuts-context.js';
import { useUnderToasts } from '../components/toast-context.js';
import { gravestBadge, SidebarPanel, UnseenDot, useUnseenWords } from '../components/ui/sidebar.js';
import { focusables } from '../lib/anchor.js';
import { useFocusScope } from '../lib/focus-scope.js';
import { isFocusSeen } from '../lib/focus-seen.js';
import { scrollerOf } from '../lib/follow-end.js';
import { leaveWords } from '../lib/leave-words.js';
import { isPlainClick } from '../lib/links.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { hints, previews } from '../lib/passing.js';
import { FADES_IN, PHONE_BAR, PHONE_BAR_CONTROL, PHONE_BAR_FOLDS, SCRIM } from '../lib/recipes.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { holdPage } from '../lib/still-page.js';
import { cn } from '../lib/utils.js';
import { usePageTrail } from './page-trail-context.js';
const MENU = 'menu';
const HOME = 'ioiti-ui.home';
const within = (value) => Math.min(1, Math.max(0, value));
/** How far a page is read down before the bar gives it its room, and back up before it is whole again, in pixels. */
const DOWN = 24;
const UP = 12;
/** Within this of either end of the page, the bar is whole. */
const END = 32;
/** How long another page may be scrolled as it comes, by nobody (one come back to, a part its address names), in ms. */
const COMES = 500;
/**
 * Whether the page is being read: scrolled down, until it is scrolled a little back up, is at one of its ends, or is
 * another page. Gives what says it is not, too: the keyboard is in the bar.
 */
function useReading(scroller, page, bar) {
    // The visit that is read, rather than whether one is: another page is another visit at once, whatever was heard of the
    // last one (a state set back in the render is lost where React has an update of it left to apply).
    const visit = useMemo(() => ({ page }), [page]);
    const [read, setRead] = useState(null);
    const first = useRef(visit);
    useEffect(() => {
        const frame = scroller.current;
        if (!frame)
            return;
        const came = first.current === visit ? -COMES : performance.now();
        let last = frame.scrollTop;
        let way = 0;
        const hear = () => {
            const step = frame.scrollTop - last;
            last = frame.scrollTop;
            if (last < END || frame.scrollHeight - frame.clientHeight - last < END || performance.now() - came < COMES) {
                way = 0;
                setRead(null);
                return;
            }
            way = Math.sign(step) === Math.sign(way) ? way + step : step;
            if (way < -UP)
                setRead(null);
            else if (way > DOWN) {
                const focused = bar.current?.querySelector(':focus-visible');
                if (!focused || !isFocusSeen(focused))
                    setRead(visit);
            }
        };
        frame.addEventListener('scroll', hear, { passive: true });
        return () => frame.removeEventListener('scroll', hear);
    }, [scroller, visit, bar]);
    return [read === visit, useCallback(() => setRead(null), [])];
}
/** The height of what the bar holds, followed as it changes; another panel's, gone to from the one before. */
function usePanelHeight(panel, of, reduced) {
    const tall = useMotionValue(0);
    const goal = useRef(null);
    useLayoutEffect(() => {
        const box = panel.current;
        if (!box || typeof ResizeObserver === 'undefined')
            return;
        const observer = new ResizeObserver(() => {
            if (box.offsetHeight === goal.current)
                return;
            goal.current = null;
            tall.jump(box.offsetHeight);
        });
        observer.observe(box);
        return () => observer.disconnect();
    }, [panel, tall]);
    const before = useRef(of);
    useLayoutEffect(() => {
        const now = panel.current?.offsetHeight ?? 0;
        const swaps = before.current !== undefined && of !== undefined && before.current !== of;
        before.current = of;
        if (!swaps || reduced) {
            tall.jump(now);
            return;
        }
        goal.current = now;
        void animate(tall, now, motionTransitions.springSheet).then(() => {
            if (goal.current === now)
                goal.current = null;
        });
    }, [panel, tall, of, reduced]);
    return tall;
}
/** The menu with the trail's first step at its top, where it is none of its pages: the top bar leads there, so does this. */
function withHome(sections, home) {
    const listed = sections.some((section) => section.items.some((item) => item.href === home.href || item.children?.some((child) => child.href === home.href)));
    return listed ? sections : [{ id: HOME, items: [{ id: HOME, label: home.label, href: home.href, icon: _jsx(House, {}) }] }, ...sections];
}
/**
 * The shell of a phone, in one bar at the foot of the page, where the thumb is: where the page is (a step up, the section,
 * its name), the states, what is looked at all day. Pressed or drawn up, it grows into the whole menu; what else it
 * holds opens in it as well, its title and its close button where the thumb already is. A page read down gets its room: the
 * bar closes around the page's name and what must not be missed. Internal: AppShell draws it (`phoneBar`).
 */
export function PhoneBar({ sections: given, activeId, linkComponent, header, footer, home, chips, end, menuEnd, onSearch, pending, scroller, fixed, pathname, entry, }) {
    const Link = useLinkComponent(linkComponent);
    const { shell: words, shortcuts } = useMessages();
    const unseenWords = useUnseenWords();
    const reduced = useReducedMotionConfig() ?? false;
    const id = useId();
    const bar = useRef(null);
    const surface = useRef(null);
    const panel = useRef(null);
    const name = useRef(null);
    // Where what it holds is drawn, for it to know (PhoneBarPanel) and for the bar.
    const bodyRef = useRef(null);
    const [body, setBody] = useState(null);
    const keepBody = useCallback((element) => {
        bodyRef.current = element;
        setBody(element);
    }, []);
    const [row, setRow] = useState(null);
    /* ───────────── where the page is ───────────── */
    const trail = usePageTrail();
    const shown = trail.at(-1)?.label ?? entry ?? home.label;
    const before = trail.slice(0, -1);
    const over = before.at(-1);
    const up = before.findLast((step) => step.href);
    const { label: homeLabel, href: homeHref } = home;
    const sections = useMemo(() => withHome(given, { label: homeLabel, href: homeHref }), [given, homeLabel, homeHref]);
    // A count is no alarm: the menu's button tells of a state alone.
    const unseen = gravestBadge(given.flatMap((section) => section.items.flatMap((item) => [item, ...(item.children ?? [])])));
    const alarm = unseen === 'neutral' ? null : unseen;
    /* ───────────── what it holds ───────────── */
    // How far it is grown: 0, a bar; 1, whole. What it holds is drawn until it is a bar again.
    const grown = useMotionValue(0);
    const [held, setHeld] = useState(null);
    const [open, setOpen] = useState(false);
    // What is open now, as an event finds it: two can come before anything is drawn again.
    const now = useRef(null);
    /** How fast the finger let it go, in bars a second: it goes on at that speed. */
    const speed = useRef(0);
    /** What opened it, for the focus to go back to. */
    const opener = useRef(null);
    const still = useRef(reduced);
    useEffect(() => {
        still.current = reduced;
    }, [reduced]);
    const go = useCallback((to) => {
        const velocity = speed.current;
        speed.current = 0;
        // Said beside a control that goes with the bar, or on the page, out of use meanwhile.
        hints.leave();
        previews.leave();
        setOpen(to === 1);
        void animate(grown, to, still.current ? motionTransitions.easeFast : { ...motionTransitions.springSheet, velocity }).then(() => {
            if (!now.current && grown.get() < 0.01)
                setHeld(null);
        });
    }, [grown]);
    const hold = useCallback((key, next) => {
        const last = now.current;
        const mine = { key, onClose: next.onClose };
        now.current = mine;
        const focused = document.activeElement;
        if (!last && focused instanceof HTMLElement && surface.current?.contains(focused) && !panel.current?.contains(focused))
            opener.current = focused;
        setHeld({ key, ...next });
        go(1);
        if (last && last.key !== key)
            last.onClose();
        return () => {
            // Another has taken its place: the bar is that one's.
            if (now.current !== mine)
                return;
            now.current = null;
            go(0);
        };
    }, [go]);
    const close = useCallback(() => now.current?.onClose(), []);
    const place = useMemo(() => ({ hold, held: held?.key ?? null, body, row }), [hold, held?.key, body, row]);
    const letGo = useRef(null);
    const menu = { label: words.navigation, closeLabel: words.closeNavigation, onClose: () => letGo.current?.() };
    const openMenu = () => {
        letGo.current = hold(MENU, menu);
    };
    useShortcut('mod+b', () => (now.current?.key === MENU ? close() : openMenu()), {
        description: words.openNavigation,
        group: shortcuts.navigation,
        layer: surface,
    });
    // The page under it holds still, the window's too: a finger on its shade scrolled it.
    useEffect(() => (open ? holdPage() : undefined), [open]);
    // Another page: what was open was the last one's.
    const page = useRef(pathname);
    useEffect(() => {
        if (page.current === pathname)
            return;
        page.current = pathname;
        close();
    }, [pathname, close]);
    /* ───────────── its keys ───────────── */
    // A dialog while it is open. What opens it is in it, out of use meanwhile: the focus goes in by hand, and back.
    useFocusScope(surface, { active: open, autoFocus: false, restoreFocus: false, onEscape: close });
    useEffect(() => {
        if (!open)
            return;
        const [frame, own] = [surface.current, name.current];
        return () => {
            const focused = document.activeElement;
            // Gone somewhere of its own (a page that takes it): left there.
            if (focused && focused !== document.body && !frame?.contains(focused))
                return;
            const from = opener.current;
            opener.current = null;
            const back = from?.isConnected && !from.closest('[inert]') ? from : own;
            back?.focus({ preventScroll: true });
        };
    }, [open]);
    const key = held?.key;
    useEffect(() => {
        if (!open || !key || body?.contains(document.activeElement))
            return;
        const first = key === MENU ? panel.current?.querySelector('nav [aria-current="page"]') : body && focusables(body)[0];
        const target = first ?? surface.current?.querySelector('[data-close]');
        target?.focus({ preventScroll: true });
    }, [open, key, body]);
    // The menu, on the page shown: a long one may have it out of sight.
    useLayoutEffect(() => {
        const entry = key === MENU ? panel.current?.querySelector('nav [aria-current="page"]') : null;
        if (!entry)
            return;
        const list = scrollerOf(entry);
        if (!panel.current?.contains(list))
            return;
        const [row, frame] = [entry.getBoundingClientRect(), list.getBoundingClientRect()];
        list.scrollTop += (row.top + row.bottom - frame.top - frame.bottom) / 2;
    }, [key]);
    /* ───────────── the finger ───────────── */
    const tall = usePanelHeight(panel, key, reduced);
    // It follows the finger: drawn up, the menu; down, whatever it holds closes.
    const drawn = useRef(false);
    /** Where it was as the finger took it, however far it was grown. */
    const from = useRef(0);
    /** *foot*: held by its row, at the foot of the screen, where a finger has little room to go down. */
    const pan = (foot) => ({
        onPointerDown: ({ button }) => {
            if (button === 0)
                leaveWords();
        },
        onPanStart: (_, { offset }) => {
            if (Math.abs(offset.x) > Math.abs(offset.y))
                return;
            drawn.current = true;
            if (!now.current)
                setHeld({ key: MENU, ...menu });
            grown.stop();
            from.current = grown.get() + offset.y / (tall.get() || 1);
        },
        onPan: (_, { offset }) => {
            if (drawn.current && tall.get())
                grown.set(within(from.current - offset.y / tall.get()));
        },
        onPanEnd: (_, { offset, velocity }) => {
            if (!drawn.current)
                return;
            // The press that ends it is no press on what is under the finger.
            window.setTimeout(() => {
                drawn.current = false;
            });
            const was = now.current !== null;
            const opens = Math.abs(velocity.y) > 300 ? velocity.y < 0 : grown.get() > (was ? 0.7 : 0.3) && !(was && foot && offset.y > 16);
            speed.current = tall.get() ? -velocity.y / tall.get() : 0;
            if (opens && !was)
                openMenu();
            else if (opens || !was)
                go(was ? 1 : 0);
            else {
                flushSync(close);
                // An application that holds what is open may keep it so: it is then whole again.
                if (now.current)
                    go(1);
            }
        },
        onClickCapture: (event) => {
            if (!drawn.current)
                return;
            event.preventDefault();
            event.stopPropagation();
        },
    });
    /* ───────────── its size ───────────── */
    const [reading, stopReading] = useReading(scroller, pathname, surface);
    const small = reading && !held;
    // Reduced, what it holds only fades: it is there at its height at once.
    const height = useTransform(() => tall.get() * (reduced ? Math.ceil(within(grown.get())) : within(grown.get())));
    const holding = useTransform(() => within(grown.get() * (reduced ? 1 : 2.5)));
    const barRow = useTransform(() => within(1 - grown.get() * 3));
    const heldRow = useTransform(() => within(grown.get() * 3 - 1));
    useUnderToasts(bar);
    // What it holds that scrolls, holding no control, is a stop of the keyboard.
    const bodyStop = useScrollRegion(bodyRef, { label: held?.label });
    const search = () => {
        // Closed first, the focus back in the bar: the search gives it back there.
        flushSync(close);
        onSearch?.();
    };
    return (_jsxs(PhoneBarContext, { value: place, children: [held && (_jsx(motion.div, { "aria-hidden": true, onClick: close, style: { opacity: grown }, className: cn(fixed ? 'fixed' : 'absolute', 'inset-0 z-50 over-page', SCRIM, !open && 'pointer-events-none') })), _jsx("header", { ref: bar, className: cn(fixed ? 'fixed' : 'absolute', 'pointer-events-none inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto max-w-md over-page', held ? 'z-50' : 'z-35'), children: _jsx("div", { "data-small": small ? '' : undefined, className: "group/phone-bar grid grid-cols-[0fr_minmax(0,auto)_0fr] transition-[grid-template-columns] duration-300 ease-soft motion-reduce:transition-none data-small:grid-cols-[0.5fr_minmax(0,auto)_0.5fr]", children: _jsxs("div", { ref: surface, id: id, "data-slot": "phone-bar", role: open ? 'dialog' : undefined, "aria-modal": open || undefined, "aria-label": open ? held?.label : undefined, onFocus: (event) => isFocusSeen(event.target) && stopReading(), className: cn(PHONE_BAR, 'pointer-events-auto relative col-start-2 min-w-0 overflow-clip'), children: [_jsx(motion.div, { style: { height }, inert: !open, "aria-hidden": !open || undefined, className: "relative overflow-clip", children: _jsxs(motion.div, { ref: panel, style: { opacity: holding }, className: "absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-7rem)] flex-col [@media(height<30rem)]:max-h-[calc(100dvh-5.5rem)]", children: [_jsx("div", { className: cn('flex min-h-0 flex-col', held && key !== MENU && 'invisible absolute inset-x-0 bottom-0'), children: _jsx(SidebarPanel, { touch: true, collapsed: false, sections: sections, activeId: activeId || (pathname === home.href ? HOME : ''), linkComponent: linkComponent, onNavigate: close, header: _jsxs(motion.div, { ...pan(false), className: "-mx-4 flex h-full min-w-0 flex-1 touch-none items-center gap-3 px-4 select-none", children: [_jsx("div", { className: "min-w-0 flex-1", children: header }), _jsx("div", { className: "flex shrink-0 items-center gap-1 empty:hidden", children: menuEnd })] }), footer: footer }) }), _jsx("div", { ref: keepBody, ...bodyStop, className: cn('min-h-0 overflow-y-auto overscroll-contain', (!held || key === MENU) && 'hidden') })] }) }), _jsxs(motion.div, { ...pan(true), className: "relative h-[54px] touch-none select-none transition-[height] duration-300 ease-soft motion-reduce:transition-none group-data-small/phone-bar:h-[42px]", children: [_jsxs(motion.div, { style: { opacity: barRow }, inert: open, "aria-hidden": open || undefined, className: "flex h-full items-center gap-0.5 px-1.5", children: [up?.href && (_jsx("span", { className: PHONE_BAR_FOLDS, children: _jsx(Link, { href: up.href, "aria-label": words.backTo(up.label), 
                                                    // Followed, it goes with the page left: the focus stays in the bar, on where one is.
                                                    onClick: (event) => isPlainClick(event) && name.current?.focus({ preventScroll: true }), className: cn(PHONE_BAR_CONTROL, 'min-w-9 px-0 [&>svg]:size-5'), children: _jsx(ChevronLeft, { "aria-hidden": true }) }) })), _jsxs("button", { ref: name, type: "button", onClick: openMenu, "aria-haspopup": "dialog", "aria-expanded": open && key === MENU, "aria-controls": open && key === MENU ? id : undefined, className: cn('relative flex h-11 min-w-0 flex-1 cursor-pointer items-center rounded-full pr-1.5 text-left transition-[height,padding,background-color] duration-300 ease-soft motion-reduce:transition-colors hover:bg-surface-hover focus-ring', 
                                                // Small, it is pressed as high as the bar is.
                                                'before:absolute before:inset-x-0 before:-inset-y-1 group-data-small/phone-bar:h-9 group-data-small/phone-bar:px-3', up ? 'pl-1' : 'pl-3'), children: [!up && (_jsx("span", { className: PHONE_BAR_FOLDS, children: _jsxs("span", { className: "relative mr-3 size-5", children: [_jsx(MenuIcon, { "aria-hidden": true, className: "size-5" }), alarm && _jsx(UnseenDot, { tone: alarm, className: "absolute -right-1 -top-0.5 size-2 ring-2 ring-surface glass:ring-0" })] }) })), _jsxs("span", { className: "sr-only", children: [words.navigation, alarm && `, ${unseenWords[alarm]}`, ","] }), ' ', _jsxs("span", { className: cn(FADES_IN, 'min-w-0 leading-tight'), children: [over && (_jsx("span", { className: "grid grid-rows-[minmax(0,1fr)] text-[11px] text-muted-foreground transition-[grid-template-rows,opacity] duration-300 ease-soft motion-reduce:transition-opacity group-data-small/phone-bar:grid-rows-[minmax(0,0fr)] group-data-small/phone-bar:opacity-0", children: _jsxs("span", { className: "truncate", children: [over.label, _jsx("span", { className: "sr-only", children: "," })] }) })), ' ', _jsx("span", { className: "block truncate text-sm font-medium", children: shown })] }, `${over?.label}/${shown}`)] }), chips, end] }), _jsxs(motion.div, { style: { opacity: heldRow }, inert: !open, "aria-hidden": !open || undefined, className: "absolute inset-0 flex items-center gap-1 border-t border-border px-1.5", children: [key === MENU &&
                                                (onSearch ? (_jsxs("button", { type: "button", onClick: search, className: "flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-full bg-surface-hover px-4 text-left text-sm text-muted-foreground transition-colors hover:text-foreground focus-ring", children: [_jsx(Search, { "aria-hidden": true, className: "size-4 shrink-0" }), _jsx("span", { className: "truncate", children: words.goToPage })] })) : (_jsx("p", { className: "min-w-0 flex-1 truncate pl-3.5 text-sm font-semibold", children: words.navigation }))), _jsx("div", { ref: setRow, className: "contents" }), held && (_jsx("button", { type: "button", "data-close": true, onClick: close, "aria-label": held.closeLabel, className: cn(PHONE_BAR_CONTROL, 'min-w-11 [&>svg]:size-5'), children: _jsx(X, { "aria-hidden": true }) }))] }), _jsx("span", { "aria-hidden": true, className: cn('pointer-events-none absolute inset-x-7 bottom-0 h-0.5 rounded-full bg-foreground/50 transition-opacity duration-300 ease-soft accent:bg-brand', pending ? 'opacity-100 delay-300 motion-safe:animate-pulse' : 'opacity-0') })] })] }) }) })] }));
}
