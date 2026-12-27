// What is written as it is read (an answer that streams, the steps of a job) followed to its foot: the view stays there as
// it grows, until the reader scrolls up, and goes back when asked.
import { animate } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefCallback } from 'react'

import { onMeasured } from './gliding-size.js'
import { isMotionReduced } from './motion.js'
import { motionTransitions } from './motion-tokens.js'

/** Within this of its foot, in pixels, a view that comes down is at it, and none needs a way back there: a line or two. */
export const AT_FOOT = 48
/** The most that is glided over, in heights of the view: from further away, the view is first put this near. */
const NEAR = 1.5

type Frame = Pick<HTMLElement, 'scrollTop' | 'scrollHeight' | 'clientHeight'>

const footOf = (frame: Frame) => Math.max(0, frame.scrollHeight - frame.clientHeight)

/** Whether *frame* shows the end of what it holds, or nearly. */
export const isAtFoot = (frame: Frame): boolean => footOf(frame) - frame.scrollTop <= AT_FOOT

/** What *element* scrolls in: the nearest frame around it made to scroll, or the window's own. */
export function scrollerOf(element: Element): HTMLElement {
  for (let frame = element.parentElement; frame && frame !== document.body; frame = frame.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(frame).overflowY)) return frame
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement
}

/**
 * Glides *frame* to its foot, wherever that is by then, and gives what stops it; *ended* is told whether it came there. At
 * once where motion is reduced. The reader's own scroll up on the way is theirs: it stops where they are.
 */
export function glideToFoot(frame: HTMLElement, ended?: (there: boolean) => void): () => void {
  const from = Math.max(frame.scrollTop, footOf(frame) - frame.clientHeight * NEAR)
  if (isMotionReduced() || footOf(frame) - from < 1) {
    frame.scrollTop = footOf(frame)
    ended?.(true)
    return () => {}
  }
  let put = from
  frame.scrollTop = from
  const leave = onMeasured(() => {
    frame.scrollTop = put
  })
  const way = animate(0, 1, {
    ...motionTransitions.easeSoft,
    onUpdate: (share) => {
      if (frame.scrollTop < put - 2) {
        stop()
        ended?.(false)
        return
      }
      frame.scrollTop = from + (footOf(frame) - from) * share
      put = frame.scrollTop
    },
    onComplete: () => {
      leave()
      ended?.(true)
    },
  })
  const stop = () => {
    leave()
    way.stop()
  }
  return stop
}

/** What `useFollowEnd` follows. */
export interface FollowEndOptions {
  /** What is written, by a name of its own (a conversation's id, its latest request's): another one is followed from its foot. */
  of?: string | number
  /**
   * It is being written: what grows is followed. Once it is not, the view stays where it is; written on, it is followed
   * again by a reader who is at its foot.
   */
  live?: boolean
}

/** What `useFollowEnd` gives. */
export interface FollowEndState {
  /** For the element what is written is in: its growth is followed, in whatever scrolls around it. */
  ref: RefCallback<HTMLElement>
  /** The reader has scrolled up from what is being written: the moment for a way back. */
  away: boolean
  /** Glides to the foot, followed again from there. */
  toEnd: () => void
}

/**
 * Follows what is written as it is read: the view stays at the foot of what scrolls as it grows, lets go as the reader
 * scrolls up, and is taken up again once they are back there, or by `toEnd`. `FollowEnd` draws the button too.
 */
export function useFollowEnd({ of, live = true }: FollowEndOptions = {}): FollowEndState {
  const [content, setContent] = useState<HTMLElement | null>(null)
  const [away, setAway] = useState(false)
  /** Whether what grows is followed: until the reader scrolls up, and again once they are back at its foot. */
  const follows = useRef(true)
  const glide = useRef<(() => void) | null>(null)
  /** Whether it is being written, as it is drawn: read by what the browser tells, whenever that is. */
  const written = useRef(live)
  /** What was opened: what it is in, once there was something of it to scroll, or it was being written. */
  const opened = useRef<HTMLElement | null>(null)

  const stop = useCallback(() => {
    glide.current?.()
    glide.current = null
  }, [])

  // Another one: at its foot, wherever the view was in the one before.
  useLayoutEffect(() => {
    stop()
    follows.current = true
    setAway(false)
  }, [of, stop])

  // Gone, or drawn in another element: nothing is led to its foot any more.
  useEffect(() => stop, [content, stop])

  // As it begins to be written, and with what it ended with, drawn as it stops being followed: at its foot. A view on its
  // way there goes on, to where the foot is by then: put there at once, its next step would take it back up, and it would be
  // stopped short.
  useLayoutEffect(() => {
    if (written.current === live) return
    written.current = live
    if (!content || glide.current) return
    const frame = scrollerOf(content)
    if (follows.current) frame.scrollTop = footOf(frame)
    setAway(live && !follows.current && !isAtFoot(frame))
  }, [live, content])

  useEffect(() => {
    if (!content) return
    // Looked for again as it is written on: a panel made large meanwhile scrolls by itself.
    const frame = scrollerOf(content)
    // Opened with nothing being written, it shows what the page shows of it, which may come after it: written on, it is
    // followed from its foot only.
    const look = () => {
      if (opened.current === content) return
      if (!written.current) follows.current = isAtFoot(frame)
      if (written.current || footOf(frame) > AT_FOOT) opened.current = content
    }
    look()
    // What the window scrolls tells the document, not its element.
    const heard = frame === document.scrollingElement ? document : frame
    let top = frame.scrollTop
    const onScroll = () => {
      const moved = frame.scrollTop - top
      // Read again where it was, or a pixel away, which adds up to a scroll where more come.
      if (Math.abs(moved) <= 1) return
      top = frame.scrollTop
      // On its way there, the view passes by places short of the foot: the reader's only if it goes back up.
      if (glide.current && moved > 0) return
      // Nothing being written, the reader is where they are: at its foot, or not.
      if (!written.current && !glide.current) {
        follows.current = isAtFoot(frame)
        return
      }
      if (moved < 0) {
        stop()
        // Let go of by a line as by a page: near the foot still, the next line would take the reader back there. But where the
        // foot itself came up (what is written got shorter), the view is still at it.
        follows.current = footOf(frame) - top < 2
      } else if (isAtFoot(frame)) follows.current = true
      setAway(!follows.current && !isAtFoot(frame))
    }
    heard.addEventListener('scroll', onScroll, { passive: true })
    // What glides to less was that high for a moment, and took the view up: back before it is seen, or told as a scroll. To
    // the foot; to where it was, once nothing is written.
    const leave = onMeasured(() => {
      if (!follows.current || glide.current) return
      if (written.current) frame.scrollTop = footOf(frame)
      else if (frame.scrollTop < top) frame.scrollTop = top
      top = frame.scrollTop
    })
    // At once: a glide would lag behind what streams. Told of its size as it starts to look, which opens it at its foot.
    const watched =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (!written.current) return look()
            if (glide.current) return
            if (follows.current) {
              frame.scrollTop = footOf(frame)
              // The browser tells of it at its next frame: a scroll of the reader's before then goes from here.
              top = frame.scrollTop
            } else setAway(!isAtFoot(frame))
          })
    watched?.observe(content)
    if (frame !== document.scrollingElement) watched?.observe(frame)
    return () => {
      heard.removeEventListener('scroll', onScroll)
      leave()
      watched?.disconnect()
    }
  }, [content, live, of, stop])

  const toEnd = useCallback(() => {
    if (!content) return
    stop()
    follows.current = true
    setAway(false)
    let over = false
    const frame = scrollerOf(content)
    const way = glideToFoot(frame, (there) => {
      over = true
      glide.current = null
      follows.current = there
      setAway(!there && !isAtFoot(frame))
    })
    if (!over) glide.current = way
  }, [content, stop])

  return { ref: setContent, away: away && live, toEnd }
}
