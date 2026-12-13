import { createContext, useContext } from 'react';
/** On a page: an h2, under the page's h1, whose title is as large as a sheet's. */
const PAGE = { level: 2, size: 'sheet' };
/** Under a sheet's title, an h2. */
export const IN_A_SHEET = { level: 3, size: 'sheet' };
/** Under a dialog's title, an h2, smaller than a sheet's. */
export const IN_A_DIALOG = { level: 3, size: 'dialog' };
export const SectionContext = createContext(PAGE);
/** Where a Section stands. */
export function useSectionPlace() {
    return useContext(SectionContext);
}
/** The size of what a part holds: a step smaller in a sheet or a dialog, what is deeper a panel's title's size. */
export function sizeWithin(size) {
    return size === 'sheet' || size === 'dialog' ? 'part' : 'panel';
}
/** The place of what is under a heading of this level, at this size. */
export function under(level, size) {
    return { level: Math.min(level + 1, 6), size };
}
