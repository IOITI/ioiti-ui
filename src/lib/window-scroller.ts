/** The element the window scrolls. */
export const windowScroller = (): HTMLElement => (document.scrollingElement as HTMLElement | null) ?? document.documentElement

/** Where *frame* shows what it scrolls, from the top of the window: all of the window, where the window scrolls it. */
export function viewOf(frame: HTMLElement): { top: number; bottom: number } {
  if (frame === windowScroller()) return { top: 0, bottom: window.innerHeight }
  const { top, bottom } = frame.getBoundingClientRect()
  return { top: top + frame.clientTop, bottom }
}
