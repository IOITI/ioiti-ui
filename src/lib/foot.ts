import { scrollerOf } from './follow-end.js'

/**
 * How much of the foot of the page *element* takes, held there, in pixels: its height, and what is left under it. What
 * sticks there (a SaveBar) stands above its frame's own padding as well, which is the bar of a phone's room in AppShell's
 * page. The toasts clear as much.
 */
export function footTaken(element: HTMLElement | null): number {
  if (!element) return 56 + 16
  const { bottom, position } = getComputedStyle(element)
  const under = parseFloat(bottom)
  const padding = position === 'sticky' ? parseFloat(getComputedStyle(scrollerOf(element)).paddingBottom) : 0
  return element.offsetHeight + (Number.isFinite(under) ? under : 16) + (padding || 0)
}
