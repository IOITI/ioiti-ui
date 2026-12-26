// What is written as it is read (an answer that streams, the steps of a job) followed to its foot: the view stays there as
// it grows, until the reader scrolls up, and goes back when asked.
import { animate } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefCallback } from 'react'

import { isMotionReduced } from './motion.js'
import { motionTransitions } from './motion-tokens.js'

/** Within this of its foot, in pixels, the view is at it: a line or two. */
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
  const way = animate(0, 1, {
    ...motionTransitions.easeSoft,
    onUpdate: (share) => {
      if (frame.scrollTop < put - 2) {
        way.stop()
        ended?.(false)
        return
      }
      frame.scrollTop = from + (footOf(frame) - from) * share
      put = frame.scrollTop
    },
    onComplete: () => ended?.(true),
  })
  return () => way.stop()
}

/** What `useFollowEnd` follows. */
export interface FollowEndOptions {
  /** What is written, by a name of its own (a conversation's id, its latest request's): another one is followed from its foot. */
  of?: string | number
  /** It is being written: what grows is followed. Once it is not, the view stays where it is. */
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
  const atFoot = useRef(true)
  const glide = useRef<(() => void) | null>(null)

  const stop = useCallback(() => {
    glide.current?.()
    glide.current = null
  }, [])

  // Another one: at its foot, wherever the view was in the one before.
  useLayoutEffect(() => {
    atFoot.current = true
    setAway(false)
  }, [of])

  useEffect(() => {
    if (!content || !live) return
    const frame = scrollerOf(content)
    // What the window scrolls tells the document, not its element.
    const heard = frame === document.scrollingElement ? document : frame
    let top = frame.scrollTop
    const onScroll = () => {
      const up = frame.scrollTop < top - 1
      top = frame.scrollTop
      // On its way there, the view passes by places short of the foot: the reader's only if it goes back up.
      if (glide.current && !up) return
      if (up) stop()
      atFoot.current = isAtFoot(frame)
      setAway(!atFoot.current)
    }
    heard.addEventListener('scroll', onScroll, { passive: true })
    // At once: a glide would lag behind what streams. Told of its size as it starts to look, which opens it at its foot.
    const watched =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (atFoot.current && !glide.current) frame.scrollTop = footOf(frame)
          })
    watched?.observe(content)
    if (frame !== document.scrollingElement) watched?.observe(frame)
    return () => {
      heard.removeEventListener('scroll', onScroll)
      watched?.disconnect()
      stop()
    }
  }, [content, live, of, stop])

  // Ended, what it ended with is drawn as it stops being followed: once more.
  const wasLive = useRef(live)
  useLayoutEffect(() => {
    if (wasLive.current && !live && content && atFoot.current) {
      const frame = scrollerOf(content)
      frame.scrollTop = footOf(frame)
    }
    wasLive.current = live
  }, [live, content])

  const toEnd = useCallback(() => {
    if (!content) return
    stop()
    atFoot.current = true
    setAway(false)
    let over = false
    const way = glideToFoot(scrollerOf(content), (there) => {
      over = true
      glide.current = null
      atFoot.current = there
      setAway(!there)
    })
    if (!over) glide.current = way
  }, [content, stop])

  return { ref: setContent, away: away && live, toEnd }
}
