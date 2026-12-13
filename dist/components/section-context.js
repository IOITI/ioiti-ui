import { createContext, useContext } from 'react';
/** On a page: an h2, under the page's h1, as a panel's title. */
const PAGE = { level: 2, compact: false };
/** Under a sheet's or a dialog's title, an h2. */
export const IN_A_LAYER = { level: 3, compact: false };
export const SectionContext = createContext(PAGE);
/** Where a Section stands. */
export function useSectionPlace() {
    return useContext(SectionContext);
}
/** The place of what is under a heading of this level, in a frame of small titles. */
export function under(level) {
    return { level: Math.min(level + 1, 6), compact: true };
}
