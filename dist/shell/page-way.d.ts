import type { Menu } from './navigation.js';
/** The side a page comes from. */
export type PageWay = 'below' | 'above' | 'right' | 'left';
/** An address, as the shell is given it. */
export interface PageAddress {
    pathname: string;
    search?: string;
}
/**
 * The side the page at *to* comes from, for a reader who was at *from*. A neighbour, as its link says it is (`rel`:
 * `next`, `prev`), from the right or the left; another entry of the menu, or a page under it, from below or above, as it
 * stands in the sidebar; a page under the one left from the right, and the one it was under from the left. None where the
 * two are not told apart so: a record from another by a link that says nothing, an address that is no page of the menu.
 */
export declare function pageWay(menu: Menu, from: PageAddress, to: PageAddress, rel?: string): PageWay | null;
