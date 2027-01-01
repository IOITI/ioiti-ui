// What the page scrolls in. Its own frame, <main>, the shell around it as high as the window: a page of its own on a wide
// window, where the sidebar and the top bar stay. The window itself on a phone (AppShell's `phoneBar`): a phone's browser
// draws a page under the clock and under its own bar, and gives that bar's room back as it is read, only where the page is
// what the window scrolls. Safari draws nothing there but the page's colour otherwise, whatever its viewport tag says.
import { useInsertionEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { windowScroller } from '../lib/window-scroller.js';
/** On <html> while the window scrolls the page: how it is read then is in phone.css, how it changes in motion.css. */
export const PAGE_SCROLL_ATTRIBUTE = 'data-page-scroll';
/** On <html>, how far down the page just left was: its picture, as tall as it, is drawn from there (motion.css). */
const LEFT_AT = '--ioiti-page-left-at';
function put(frame, top) {
    if (frame)
        frame.scrollTop = top;
}
/**
 * What the page scrolls in, for what follows it: *main*, or the window's own element while *whole*. *page* is the page
 * shown. In the window, a page opens at its top, and the browser leaves it to the shell to bring one back to where it was;
 * the element hears its own `scroll`, as any other does: the browser tells the document of it alone. Turned (a phone held
 * sideways), the page stays as far down as it was.
 */
export function usePageScroll(main, page, whole) {
    const scroller = useMemo(() => whole
        ? {
            get current() {
                return windowScroller();
            },
        }
        : main, [main, whole]);
    const top = useRef(0);
    const last = useRef({ page, whole });
    // As the new page is put in place of the last one, before anything in it looks at where it is: in a frame of its own, it
    // would be at its top from the start.
    useInsertionEffect(() => {
        if (last.current.page === page)
            return;
        last.current.page = page;
        if (!whole)
            return;
        document.documentElement.style.setProperty(LEFT_AT, `${top.current}px`);
        top.current = 0;
        put(windowScroller(), 0);
    }, [page, whole]);
    useLayoutEffect(() => {
        if (last.current.whole === whole)
            return;
        last.current.whole = whole;
        put(whole ? windowScroller() : main.current, top.current);
    }, [main, whole]);
    useLayoutEffect(() => {
        if (!whole)
            return;
        const root = document.documentElement;
        const { scrollRestoration } = window.history;
        root.setAttribute(PAGE_SCROLL_ATTRIBUTE, '');
        window.history.scrollRestoration = 'manual';
        const tell = (event) => {
            if (event.target === document)
                windowScroller().dispatchEvent(new Event('scroll'));
        };
        document.addEventListener('scroll', tell, { passive: true });
        return () => {
            document.removeEventListener('scroll', tell);
            window.history.scrollRestoration = scrollRestoration;
            root.removeAttribute(PAGE_SCROLL_ATTRIBUTE);
            root.style.removeProperty(LEFT_AT);
        };
    }, [whole]);
    useLayoutEffect(() => {
        const frame = scroller.current;
        if (!frame)
            return;
        top.current = frame.scrollTop;
        const keep = () => {
            top.current = frame.scrollTop;
        };
        frame.addEventListener('scroll', keep, { passive: true });
        return () => frame.removeEventListener('scroll', keep);
    }, [scroller, page]);
    return scroller;
}
