import { createContext, useContext } from 'react'
import type { RefObject } from 'react'

/**
 * What the shell's page scrolls in: its <main>, or the window's own element on a phone (AppShell's `phoneBar`), which hears its
 * `scroll` there too. What follows the scroll reads it here.
 */
export const MainScrollContext = createContext<RefObject<HTMLElement | null> | null>(null)

/** The element the page scrolls in; null outside the shell (the tests of a page alone). */
export function useMainScroll(): RefObject<HTMLElement | null> | null {
  return useContext(MainScrollContext)
}
