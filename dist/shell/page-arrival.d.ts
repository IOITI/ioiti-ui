import type { RefObject } from 'react';
import type { FollowedLinks } from './followed-link.js';
import type { Menu } from './navigation.js';
/** On <html>, the side the page that arrives comes from: its picture then only fades (motion.css), as its blocks move. */
export declare const PAGE_WAY_ATTRIBUTE = "data-page-way";
export interface PageArrival {
    main: RefObject<HTMLElement | null>;
    /** What the page scrolls in: itself, or the window (`usePageScroll`). */
    scroller: RefObject<HTMLElement | null>;
    links: FollowedLinks;
    menu: Menu;
    /** The page shown (AppShell's `pageOf`), and its address. */
    page: string;
    pathname: string;
    search?: string;
    /** The visit it is, among those the browser keeps, and whether one came back to it. */
    visitKey?: string;
    returned: boolean;
}
/**
 * Another page. It comes from where it stands beside the one left (`pageWay`), its blocks one after the other, the name of
 * the row that opened it growing into its title: in the layout effect React runs inside the browser's change of page, what
 * it starts is part of it. Without one (a browser that has none) it is there at once; where nothing says its side, or
 * motion is reduced, it arrives as motion.css says. One that is come back to (Back, Forward) is as it was left
 * (`returnTo`). Gives what says, once, whether the page that has just come was brought back so: a part its address names is
 * then not where one was.
 */
export declare function usePageArrival({ main, scroller, links, menu, page, pathname, search, visitKey, returned }: PageArrival): () => boolean;
