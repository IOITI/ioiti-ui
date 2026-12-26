import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, House } from 'lucide-react';
import { useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLinkComponent } from '../components/link-context.js';
import { useMessages } from '../components/locale-context.js';
import { Breadcrumb } from '../components/ui/breadcrumb.js';
import { useChanged } from '../lib/changed.js';
import { keysOf } from '../lib/room.js';
import { cn } from '../lib/utils.js';
import { NamedContext, PublisherContext, TabTitleContext, TrailContext, usePageTrail } from './page-trail-context.js';
import { wholeTrailFits } from './trail-fit.js';
/**
 * Keeps the name the page shown gives itself (usePageName), for the trail of
 * the top bar. A name is kept with its address and only read for it: the page
 * left behind takes its name away after the next page is drawn, never before.
 */
export function PageTrailProvider({ menu, pathname, search = '', tabTitle, children }) {
    const outer = useContext(TrailContext);
    const names = tabTitle ?? outer === null;
    const [named, publish] = useState(null);
    const publisher = useMemo(() => ({ pathname, publish }), [pathname]);
    const trail = useMemo(() => ({ menu, pathname, search }), [menu, pathname, search]);
    return (_jsx(TrailContext.Provider, { value: trail, children: _jsx(PublisherContext.Provider, { value: publisher, children: _jsx(NamedContext.Provider, { value: named?.pathname === pathname ? named : null, children: _jsx(TabTitleContext.Provider, { value: names, children: children }) }) }) }));
}
/** The widths of the whole trail as drawn: each step, the gap between two, and the page's own step at its whole name. */
function measured(trail, room) {
    const steps = [...trail.querySelectorAll('ol > li')];
    const page = steps.at(-1);
    const name = page?.querySelector('[data-crumb-name]');
    const list = trail.querySelector('ol');
    return {
        room: room.clientWidth,
        before: steps.slice(0, -1).map((step) => step.getBoundingClientRect().width),
        gap: list ? Number.parseFloat(getComputedStyle(list).columnGap) || 0 : 0,
        // A name cut short is as wide as the step shows it, and what is cut off.
        page: page ? page.getBoundingClientRect().width + (name ? name.scrollWidth - name.clientWidth : 0) : 0,
    };
}
/**
 * Whether the whole trail fits the room the top bar leaves it (the chips and the controls beside it take theirs
 * first), measured again as that room changes, and as the steps do (a page's name, the fonts). Where nothing can
 * be measured (no ResizeObserver), it fits.
 */
function useWholeTrailFits(room, trail, steps) {
    const [fits, setFits] = useState(true);
    useLayoutEffect(() => {
        const box = room.current;
        const whole = trail.current;
        if (!box || !whole || typeof ResizeObserver === 'undefined')
            return;
        const measure = () => {
            // Not drawn on this screen (below lg): the shorter trail is shown anyway.
            if (getComputedStyle(whole).display === 'none')
                setFits(true);
            else
                setFits(wholeTrailFits(measured(whole, box)));
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);
        for (const step of whole.querySelectorAll('li'))
            observer.observe(step);
        document.fonts?.addEventListener('loadingdone', measure);
        return () => {
            observer.disconnect();
            document.fonts?.removeEventListener('loadingdone', measure);
        };
    }, [room, trail, steps]);
    return fits;
}
/**
 * The trail in the top bar: whole on a wide screen, as long as it fits the room the top bar leaves it (the page's
 * own name may be cut short, not the steps before it). Narrower, or where the whole trail does not fit, its last
 * two steps. On a phone, where the top bar has room for a word or two, the step before the page alone (a link back
 * when it is one): the page's own name is its heading, just under. The whole trail that does not fit is still laid
 * out, out of sight and of reach, to be measured again. Its first step is `home`: Home (`/`), in the provider's
 * language, by default.
 */
export function TopBarTrail({ home: givenHome }) {
    const Link = useLinkComponent();
    const words = useMessages().shell;
    const home = givenHome ?? { label: words.home, href: '/' };
    const items = [{ label: home.label, href: home.href, icon: _jsx(House, { "aria-hidden": true }) }, ...usePageTrail()];
    const tail = items.slice(-2);
    const keys = keysOf(tail.map((item) => item.label));
    const moved = useChanged(keys.join('\n'));
    const room = useRef(null);
    const whole = useRef(null);
    const fits = useWholeTrailFits(room, whole, JSON.stringify(items.map((item) => item.label)));
    return (_jsxs("div", { ref: room, className: "relative flex w-full min-w-0 items-center", children: [_jsx("div", { ref: whole, "aria-hidden": fits ? undefined : true, inert: !fits, className: cn('hidden min-w-0 lg:block', !fits && 'lg:invisible lg:absolute lg:left-0 lg:w-max'), children: _jsx(Breadcrumb, { items: items, wrap: false, maxItems: items.length }) }), _jsx("nav", { "aria-label": words.breadcrumb, className: cn('min-w-0 flex-1', fits && 'lg:hidden'), children: _jsx("ol", { className: "flex min-w-0 items-center gap-1 text-sm text-muted-foreground", children: tail.map((item, index) => {
                        const last = index === tail.length - 1;
                        return (_jsxs("li", { className: cn(moved && 'transition-[opacity,translate] duration-300 ease-soft starting:opacity-0 motion-safe:starting:translate-x-2', 'flex min-w-0 items-center gap-1', !last && 'md:max-w-[45%] md:shrink-0', last && tail.length > 1 && 'hidden md:flex'), children: [index > 0 && _jsx(ChevronRight, { "aria-hidden": true, className: "size-3.5 shrink-0 text-border-hover" }), last || !item.href ? (_jsx("span", { "aria-current": last ? 'page' : undefined, className: cn('truncate', last && 'font-medium text-foreground'), children: item.label })) : (_jsxs(Link, { href: item.href, className: "flex min-w-0 items-center gap-0.5 hover:text-foreground", children: [_jsx(ChevronLeft, { "aria-hidden": true, className: "size-4 shrink-0 md:hidden" }), _jsx("span", { className: "truncate", children: item.label })] }))] }, keys[index]));
                    }) }) })] }));
}
