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

/** What a toast takes of the window, 20 px above its foot: as wide as it may be (`max-w-md`), as tall as a few lines make it. */
const TOAST = { width: 448, height: 120, under: 20 }

/**
 * How much of the foot of the window the toasts leave to *fields*, what is written in and sent (a PromptComposer), in pixels:
 * all that is under the top of one that stands where they would, nothing for one that is higher up, beside them, or not seen.
 * *foot* is where the foot of the window is, at its middle; *lift*, what they leave already; *above*, what else stands there
 * under a toast (what undoes a removal). Never so much that a toast would leave the window by its top.
 */
export function leftToFields(
  fields: readonly HTMLElement[],
  foot: { left: number; bottom: number },
  { lift, above }: { lift: number; above: number },
): number {
  const tall = above + TOAST.height
  const boxes = fields.map((field) => field.getBoundingClientRect()).sort((one, other) => other.bottom - one.bottom)
  let left = 0
  for (const { top, bottom, left: from, right: to, width } of boxes) {
    const under = foot.bottom - Math.max(lift, left) - TOAST.under
    const beside = to <= foot.left - TOAST.width / 2 || from >= foot.left + TOAST.width / 2
    if (width > 0 && !beside && top < under && bottom > under - tall) left = foot.bottom - top
  }
  return Math.max(0, Math.min(left, foot.bottom - tall - 2 * TOAST.under))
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
