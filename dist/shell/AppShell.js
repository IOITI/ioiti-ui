import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, ViewTransition } from 'react';
import { useAppName } from '../components/app-context.js';
import { ErrorBoundary } from '../components/ErrorBoundary.js';
import { useMessages } from '../components/locale-context.js';
import { MainScrollContext, useMainScroll } from '../components/main-scroll-context.js';
import { Region } from '../components/Region.js';
import { ShortcutsDialog } from '../components/ShortcutsDialog.js';
import { ThemeToggle } from '../components/ThemeToggle.js';
import { Sidebar, SidebarTrigger, useSidebar } from '../components/ui/sidebar.js';
import { markLanded } from '../lib/land.js';
import { isPlainClick } from '../lib/links.js';
import { PAGE_STACK } from '../lib/recipes.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { cn } from '../lib/utils.js';
import { menuEntry, sidebarSections } from './navigation.js';
import { ErrorState } from './ErrorState.js';
import { followedLinks } from './followed-link.js';
import { usePageArrival } from './page-arrival.js';
import { usePageScroll } from './page-scroll.js';
import { PageTrailProvider, TopBarTrail } from './PageTrail.js';
import { OpenedNameContext } from './page-trail-context.js';
import { PhoneBar } from './PhoneBar.js';
import { usePhone } from './phone.js';
import { TopBarContext } from './top-bar-context.js';
/**
 * The frame of every page: the sidebar (beside the page from md up, a drawer below; ⌘B folds it),
 * the top bar with the trail of where the page is, and the page itself, which scrolls on its own
 * under the top bar. A page names itself with PageHeader. On a phone, `phoneBar` holds both in one bar
 * at the foot of the page.
 */
export function AppShell(props) {
    return (_jsx(PageTrailProvider, { menu: props.menu, pathname: props.pathname, search: props.search, tabTitle: props.tabTitle, children: _jsx(Shell, { ...props }) }));
}
function Shell({ menu, pathname, hash, search, children, appName, appDetail, brandMark, sidebarHeader, sidebarFooter, topBarChips, topBarEnd, phoneBar = false, isWide, pageOf, home, linkComponent, defaultCollapsed, collapsedStorageKey, shortcutsDialog = true, className, errorFallback, pending = false, visitKey, returned = false, }) {
    const providedName = useAppName();
    const words = useMessages().shell;
    const name = appName ?? providedName ?? '';
    const wide = isWide?.(pathname) ?? false;
    const phone = usePhone(Boolean(phoneBar));
    // The window scrolls the page of a phone (page-scroll.ts), but in a shell drawn in another one's page, a demo in its box.
    const whole = !useMainScroll() && phone;
    const [mobileOpen, setMobileOpen] = useState(false);
    // The rail as it was left, for the sidebar drawn again once a phone's window is wide.
    const [rail, setRail] = useState(defaultCollapsed);
    // Once it is in front of the reader, a chip that comes into it unfolds.
    const topBar = useRef(false);
    useEffect(() => {
        topBar.current = true;
    }, []);
    // The phone's drawer, which the button that opens it names, and says open or closed.
    const drawerId = useId();
    const frame = useRef(null);
    const main = useRef(null);
    // Another page opens at its top: where the one left was scrolled to means nothing there. A change
    // of the query alone leaves the page where it is. Before the browser paints: no frame of the new
    // page where the old one was.
    // Another page fades in as the one left fades out, the shell staying as it is (motion.css): where the browser
    // has view transitions and the page changes in a React transition, as the router's do. The page's frame is
    // keyed by the page, which enters and leaves, and never animates as it updates: an update of the page after
    // it arrived (a part of it loading, a redirect to its first tab) moved the whole page again, a step after the
    // first. A new frame also opens the page at its top.
    // Every frame of this shell has one name, the shell's own: the frame leaving and the one arriving are a pair,
    // one picture each in one group (share). Each frame of its own name (React's, kept by a frame from its arrival
    // to its leaving), WebKit (Safari, every browser of an iPhone) drew the page left a second time from the
    // second change of page on, as arriving, under the name it had arrived with: both pages at full strength.
    const page = pageOf ? pageOf(pathname) : pathname;
    const frameName = `ioiti-page-${useId()}`;
    const [links] = useState(followedLinks);
    useEffect(() => {
        const element = frame.current;
        element?.addEventListener('click', links.follow);
        return () => element?.removeEventListener('click', links.follow);
    }, [links]);
    const scroller = usePageScroll(main, page, whole);
    const takeReturn = usePageArrival({ main, scroller, links, menu, page, pathname, search, visitKey, returned });
    useScrollToPart(main, page, hash, takeReturn);
    const current = menuEntry(menu, pathname, search);
    const sections = useMemo(() => sidebarSections(menu), [menu]);
    // A page that scrolls holding no control (a page of text, of figures) is a stop of the keyboard itself, its arrows
    // scrolling it; one that holds a control is reached through it (scroll-region.ts). Each page's frame is its own.
    const pageStop = useScrollRegion(main, { region: false, key: page });
    // Past the menu to the page: the page takes the focus for as long as it keeps it (a stop already, it keeps its
    // tab index), without the address taking its fragment (a change of the address a router's guard would have to judge).
    const mainId = useId();
    const skip = (event) => {
        const page = main.current;
        if (!isPlainClick(event) || !page)
            return;
        event.preventDefault();
        if (!page.hasAttribute('tabindex')) {
            page.tabIndex = -1;
            page.addEventListener('blur', () => page.getAttribute('tabindex') === '-1' && page.removeAttribute('tabindex'), { once: true });
        }
        page.focus();
    };
    const brand = sidebarHeader ?? _jsx(AppBrand, { name: name, detail: appDetail, mark: brandMark });
    const chips = _jsx(TopBarContext, { value: topBar, children: topBarChips });
    const end = topBarEnd === undefined ? _jsx(ThemeToggle, {}) : topBarEnd;
    const held = typeof phoneBar === 'object' ? phoneBar : {};
    return (_jsxs("div", { ref: frame, className: cn(whole ? 'flex min-h-dvh' : 'flex h-dvh overflow-hidden', 
        // The bar's height, and what is under it: what is fixed at the foot of the window stands above it.
        phone && 'relative [--phone-bar-room:calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)]', className), children: [_jsx("a", { href: `#${mainId}`, onClick: skip, className: "sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:border focus:border-border focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-elevated", children: words.skipToPage }), !phone && (_jsx(Sidebar, { sections: sections, activeId: current?.id ?? '', linkComponent: linkComponent, header: brand, footer: sidebarFooter, defaultCollapsed: rail, onCollapsedChange: setRail, collapsedStorageKey: collapsedStorageKey, mobileOpen: mobileOpen, onMobileOpenChange: setMobileOpen, drawerId: drawerId })), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [phone ? (_jsx(PhoneBar, { sections: sections, activeId: current?.id ?? '', linkComponent: linkComponent, header: brand, footer: sidebarFooter, home: home ?? { label: words.home, href: '/' }, chips: chips, end: held.end, menuEnd: held.menuEnd === undefined ? end : held.menuEnd, onSearch: held.onSearch, pending: pending, scroller: scroller, fixed: whole, pathname: pathname, entry: current?.label })) : (_jsxs("header", { className: "relative flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 sm:px-6 glass-bar", children: [_jsx(SidebarTrigger, { onClick: () => setMobileOpen(true), "aria-expanded": mobileOpen, "aria-controls": mobileOpen ? drawerId : undefined }), _jsx("div", { className: "flex min-w-0 flex-1 items-center", children: _jsx(TopBarTrail, { home: home }) }), _jsx("div", { className: "flex shrink-0 items-center gap-2 empty:hidden", children: chips }), end, _jsx("span", { "aria-hidden": true, className: cn('pointer-events-none absolute inset-x-0 -bottom-px h-0.5 bg-foreground/40 transition-opacity duration-300 ease-soft accent:bg-brand', pending ? 'opacity-100 delay-300 motion-safe:animate-pulse' : 'opacity-0') })] })), _jsx(ViewTransition, { name: frameName, default: "none", enter: "ioiti-page", exit: "ioiti-page", share: "ioiti-page", children: _jsx("main", { ref: main, id: mainId, ...(whole ? undefined : pageStop), "aria-busy": pending || undefined, 
                            // A part scrolled to stops where the page's first one stands, its outline in sight (phone.css, in the window).
                            className: cn('relative flex-1', whole ? IN_WINDOW : 'scroll-pt-4 overflow-y-auto sm:scroll-pt-6', phone && OVER_BAR, phone && !whole && ABOVE_BAR), children: _jsx("div", { className: cn('relative mx-auto w-full overflow-x-clip p-4 sm:p-6', PAGE_STACK, wide ? 'max-w-none' : 'max-w-7xl'), children: _jsx(MainScrollContext.Provider, { value: scroller, children: _jsx(OpenedNameContext, { value: links.nameOf, children: _jsx(Region, { children: errorFallback === false ? (children) : (_jsx(ErrorBoundary, { resetKeys: [pathname], fallback: errorFallback ?? pageFallback, children: children })) }) }) }) }) }) }, page)] }), shortcutsDialog && _jsx(ShortcutsDialog, {})] }));
}
/**
 * A phone's page: from the top of the screen, no bar being there, to above the bar at its foot, which its last line clears.
 */
const OVER_BAR = 'pt-[env(safe-area-inset-top)] pb-(--phone-bar-room)';
/** In a frame of its own, as what sticks to its foot stands above that padding, so does what is scrolled to. */
const ABOVE_BAR = 'scroll-pb-[calc(var(--phone-bar-room)+1rem)]';
/** In the window, which no padding is taken from: what sticks to the foot of the page is told how high the bar is. */
const IN_WINDOW = '[--page-foot:var(--phone-bar-room)]';
/** What a page that failed shows by default: an ErrorState of a page, its Try again drawing it again. */
const pageFallback = ({ error, reset }) => _jsx(ErrorState, { error: error, onRetry: reset });
/**
 * The part of the page an address shows (`#rules`), scrolled to the top of the page once it is there: the browser
 * does it for a page it loads, not for one a router draws. A part drawn late (a page loading, its data arriving) is
 * waited for, 3 s at most, and while the page and the part stay the same. It is outlined for a moment (land.ts): on a page
 * that shows it already, or that cannot scroll as far, nothing else says where the link led. A page that has just been come
 * back to (*takeReturn*) is left where it was.
 */
function useScrollToPart(main, page, hash, takeReturn) {
    useLayoutEffect(() => {
        const returned = takeReturn();
        const scroller = main.current;
        const id = hash ? safeDecode(hash.replace(/^#/, '')) : '';
        if (!scroller || !id)
            return;
        const { ownerDocument } = scroller;
        const find = () => {
            const part = ownerDocument.getElementById(id);
            return part && scroller.contains(part) ? part : null;
        };
        const ends = [];
        const show = (part) => {
            part.scrollIntoView?.({ block: 'start' });
            ends.push(markLanded(part));
        };
        const found = returned ? null : find();
        if (found)
            show(found);
        else if (!returned) {
            const observer = new MutationObserver(() => {
                const part = find();
                if (!part)
                    return;
                observer.disconnect();
                show(part);
            });
            observer.observe(scroller, { childList: true, subtree: true });
            const giveUp = window.setTimeout(() => observer.disconnect(), 3000);
            ends.push(() => observer.disconnect(), () => window.clearTimeout(giveUp));
        }
        // The same link followed again leaves the address as it is: the browser scrolls to the part, and only the click says
        // so. One a component has answered itself (ScrollProgressNav, whose pill says where one is) is left to it.
        const again = (event) => {
            const link = event.target instanceof Element ? event.target.closest('a') : null;
            if (event.defaultPrevented || !isPlainClick(event) || link?.href !== ownerDocument.location.href)
                return;
            const part = find();
            if (part)
                ends.push(markLanded(part));
        };
        ownerDocument.addEventListener('click', again);
        ends.push(() => ownerDocument.removeEventListener('click', again));
        return () => ends.forEach((end) => end());
    }, [main, page, hash, takeReturn]);
}
function safeDecode(text) {
    try {
        return decodeURIComponent(text);
    }
    catch {
        return text;
    }
}
/**
 * The application's name at the top of the sidebar, beside its mark; the mark alone once the sidebar is folded.
 * The mark is in the accent, as a filled button is: its gradient and grain where it has them.
 */
export function AppBrand({ name, detail, mark }) {
    return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "grid size-7 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-bold text-background accent:bg-brand accent:bg-(image:--brand-fill) accent:text-brand-fill-foreground", children: mark ?? name.slice(0, 1).toUpperCase() }), _jsxs("div", { className: "min-w-0 leading-tight", children: [_jsx("p", { className: "truncate text-sm font-semibold", children: name }), detail && _jsx("p", { className: "truncate text-xs text-muted-foreground", children: detail })] })] }));
}
/** An action at the bottom of the sidebar (signing out), its icon alone once the sidebar is folded. */
export function SidebarFooterButton({ icon, label, className, ...props }) {
    const { collapsed } = useSidebar();
    return (_jsxs("button", { type: "button", "aria-label": label, className: cn(
        // The design's focus ring alone (design.css), not one of its own beside it.
        'flex h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-surface-hover hover:text-foreground', className), ...props, children: [_jsx("span", { className: "grid size-5 shrink-0 place-items-center [&>svg]:size-[18px]", children: icon }), !collapsed && _jsx("span", { className: "flex-1 whitespace-nowrap text-left", children: label })] }));
}
