import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'

import { scrollerOf } from './follow-end.js'
import { windowScroller } from './window-scroller.js'

/**
 * How much of the foot of the page *element* takes, held there, in pixels: its height, and what is left under it. What
 * sticks there (a SaveBar) stands above its frame's own padding as well, which is the bar of a phone's room in a shell that
 * scrolls in its own frame. The toasts clear as much.
 */
export function footTaken(element: HTMLElement | null): number {
  if (!element) return 56 + 16
  const { bottom, position } = getComputedStyle(element)
  const under = parseFloat(bottom)
  const padding = position === 'sticky' ? parseFloat(getComputedStyle(scrollerOf(element)).paddingBottom) : 0
  return element.offsetHeight + (Number.isFinite(under) ? under : 16) + (padding || 0)
}

/** How high the bar of a phone is over the foot of what the window scrolls (AppShell, on <main>); nothing elsewhere. */
const PAGE_FOOT = '--page-foot'

/** What sticks to the foot of the page, 16 px above it, and above the bar of a phone where that is over it. */
export const STICKS_AT_FOOT = 'sticky bottom-[calc(var(--page-foot,0px)+1rem)]'

/**
 * Has *element*, which sticks to the foot of what scrolls it (`STICKS_AT_FOOT`), clear the bar of a phone in the page alone:
 * in a frame of the page's own, there is no bar over its foot.
 */
export function useSticksAtFoot(element: RefObject<HTMLElement | null>, shown = true): void {
  useLayoutEffect(() => {
    const own = shown ? element.current : null
    if (!own || !getComputedStyle(own).getPropertyValue(PAGE_FOOT).trim()) return
    if (scrollerOf(own) !== windowScroller()) own.style.setProperty(PAGE_FOOT, '0px')
  }, [element, shown])
}
