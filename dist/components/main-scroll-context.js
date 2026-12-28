import { createContext, useContext } from 'react';
/**
 * What the shell's page scrolls in: its <main>, or the window's own element on a phone (AppShell's `phoneBar`), which hears its
 * `scroll` there too. What follows the scroll reads it here.
 */
export const MainScrollContext = createContext(null);
/** The element the page scrolls in; null outside the shell (the tests of a page alone). */
export function useMainScroll() {
    return useContext(MainScrollContext);
}
