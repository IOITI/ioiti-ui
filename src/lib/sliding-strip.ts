// As time passes, a strip of slots (StatusHistory's) loses its first ones and gains as many: it moves along by them, what
// leaves going out at its start as what comes enters at its end, where each block took the colour of the next one at once,
// in its place. Written by hand on the strip as it stands, once drawn: at rest it is as React drew it. By an animation of the
// browser's: there is none in a test.
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const GOES = timing(motionTransitions.easeSoft)

/** By how many slots *next* moved along from *before*, told by when each starts: 0 where it did not, or kept none of them. */
export function movedAlong(before: readonly string[], next: readonly string[]): number {
  for (let by = 0; by < before.length; by++) {
    if (before.length - by <= next.length && before.slice(by).every((at, index) => at === next[index])) return by
  }
  return 0
}

/** Moves *strip* along by *gone.length* blocks, drawn at its start with these classes until they are out. */
function slide(strip: HTMLElement, gone: readonly string[]): (() => void) | null {
  const [first, second] = strip.children
  if (!first || !second || typeof strip.animate !== 'function') return null
  const { left, width } = first.getBoundingClientRect()
  const pace = second.getBoundingClientRect().left - left
  if (!width || !pace) return null
  const blocks = [...strip.children] as HTMLElement[]
  // Each has its new colour at once: it stands where the block of that colour did.
  for (const block of blocks) block.style.transitionProperty = 'none'
  void getComputedStyle(first).backgroundColor
  for (const block of blocks) block.style.removeProperty('transition-property')
  const leaving = gone.map((className, index) => {
    const block = document.createElement('span')
    block.className = className
    Object.assign(block.style, { position: 'absolute', top: '0', bottom: '0', width: `${width}px`, left: `${(index - gone.length) * pace}px` })
    return block
  })
  strip.append(...leaving)
  const moves = strip.animate([{ transform: `translateX(${gone.length * pace}px)` }, { transform: 'translateX(0px)' }], GOES)
  const end = () => {
    clearTimeout(timer)
    moves.cancel()
    for (const block of leaving) block.remove()
  }
  const timer = setTimeout(end, GOES.duration)
  return end
}

/**
 * Moves the strip of *ref* along as its slots do. *slots* are its blocks as they are drawn: when each starts, and the classes
 * it has. What holds the strip cuts what goes past its ends.
 */
export function useSlidingStrip(ref: RefObject<HTMLElement | null>, slots: readonly { at: string; className: string }[]): void {
  const last = useRef(slots)
  const end = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    const before = last.current
    last.current = slots
    const by = before === slots ? 0 : movedAlong(before.map(({ at }) => at), slots.map(({ at }) => at))
    if (!by || !ref.current) return
    end.current?.()
    end.current = document.hidden || isMotionReduced() ? null : slide(ref.current, before.slice(0, by).map(({ className }) => className))
  })
  useEffect(() => () => end.current?.(), [])
}
