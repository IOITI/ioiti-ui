import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { endGlide, GLIDING_ATTRIBUTE, glideSize, sizeOf } from './gliding-size.js'

/** What a box that glides to its height is told. */
export interface GlidingHeightOptions {
  /** What it holds, by a name of its own: another name, and it glides from the height of the one to the other's. */
  of?: unknown
  /** Not while it is not there. */
  on?: boolean
  /** What stands at its foot (a dialog's buttons), a `relative` element: it goes with the edge, rather than being cut by it. */
  foot?: RefObject<HTMLElement | null>
}

/**
 * *box* glides to the height of *held*, the element that gives it its own, each time what it holds changes: another view, a
 * part that comes or goes. It does not lag behind what moves by itself: a part that unfolds in it, a window being resized,
 * are followed as they go. Nothing is drawn again for it. The box cuts what it holds meanwhile (`data-gliding:overflow-…`).
 */
export function useGlidingHeight(
  box: RefObject<HTMLElement | null>,
  held: RefObject<HTMLElement | null>,
  { of, on = true, foot }: GlidingHeightOptions = {},
): void {
  /** The height it had before what changes now: read after each change, since by the next one it is too late. */
  const last = useRef<number | null>(null)
  useLayoutEffect(() => {
    const frame = box.current
    const content = held.current
    if (!on || !frame || !content) {
      last.current = null
      return
    }
    const change = (glides: boolean) => {
      const from = frame.hasAttribute(GLIDING_ATTRIBUTE) ? sizeOf(frame, 'height') : last.current
      endGlide(frame)
      last.current = sizeOf(frame, 'height')
      if (glides && from !== null) glideSize(frame, 'height', from, { foot: foot?.current })
    }
    change(true)
    if (typeof ResizeObserver === 'undefined') return
    let width: number | null = null
    let moving = 0
    const observer = new ResizeObserver(([entry]) => {
      const now = entry.contentRect.width
      // Told once as it starts to watch: of what is there already.
      if (width !== null) {
        change(moving === 0 && now === width)
        // A second change in the next frame is no other change: it is a motion, which the box follows.
        cancelAnimationFrame(moving)
        moving = requestAnimationFrame(() => {
          moving = requestAnimationFrame(() => {
            moving = 0
          })
        })
      }
      width = now
    })
    observer.observe(content)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(moving)
    }
  }, [box, held, foot, of, on])
}
