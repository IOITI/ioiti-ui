import type { RefObject } from 'react';
/** On <html> while the window scrolls the page: how it is read then is in phone.css, how it changes in motion.css. */
export declare const PAGE_SCROLL_ATTRIBUTE = "data-page-scroll";
/**
 * What the page scrolls in, for what follows it: *main*, or the window's own element while *whole*. *page* is the page
 * shown. In the window, a page opens at its top, and the browser leaves it to the shell to bring one back to where it was;
 * the element hears its own `scroll`, as any other does: the browser tells the document of it alone. Turned (a phone held
 * sideways), the page stays as far down as it was.
 */
export declare function usePageScroll(main: RefObject<HTMLElement | null>, page: string, whole: boolean): RefObject<HTMLElement | null>;
