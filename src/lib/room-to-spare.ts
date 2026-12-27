// The height a panel has to spare once it is large, shared by what is drawn in it at a height of its own: its charts, its
// logs, its capped tables. Each is drawn as many times taller as the others. How many times is not known beforehand (two
// charts side by side take the room of one): it is tried, and read again, before anything is painted.
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'

import { heldBy } from './held-by.js'

export interface Room {
  /** How many times its own height each is drawn at. */
  share: number
  /** One more that has a height of its own, in pixels (0 where it is told otherwise). Returns what takes it out. */
  add: (height: number) => () => void
}

/** The room of the panel around, `null` where none can be made larger. */
export const RoomContext = createContext<Room | null>(null)

/** The height, given in the props of a chart, a log or a table, that it is drawn at: taller in a panel that is large. */
export function useRoomyHeight<Height extends number | string | undefined>(height: Height): Height {
  const room = useContext(RoomContext)
  const add = room?.add
  const own = height === undefined ? null : typeof height === 'number' ? height : 0
  useLayoutEffect(() => (own === null ? undefined : add?.(own)), [add, own])
  if (!room || room.share === 1 || height === undefined) return height
  return (typeof height === 'number' ? Math.floor(height * room.share) : `calc((${height}) * ${room.share})`) as Height
}

/** What was tried: how many times taller, and how tall all that is held was then, in pixels. */
export interface Tried {
  share: number
  held: number
}

/** The most tries for one size of the room: a capped table that has no more rows to show changes how fast the rest grows. */
const TRIES = 6

/** How long nothing in it has changed size before it is shared again, in milliseconds. */
const STILL = 80

/** The smallest share of its own height one is drawn at, where the room is less than it (a phone held on its side). */
const SMALLEST = 0.5

/**
 * How many times taller to try next, for what is held to fill its room; the last one tried again, and it is done. Never
 * less than their own heights, which scroll then, but where one of them alone is taller than its room.
 */
export function shareFor(room: number, heights: readonly number[], tried: readonly Tried[]): number {
  const last = tried[tried.length - 1]
  const before = tried[tried.length - 2]
  const spare = room - last.held
  // Each height is a whole number of pixels: each may leave one.
  if (tried.length >= TRIES || (spare >= 0 && spare <= heights.length + 1)) return last.share
  // How much taller it all is for one more time its height: as if they stood one under the other, then as was seen.
  const own = heights.reduce((sum, each) => sum + each, 0) || last.held
  const gains = before ? (last.held - before.held) / (last.share - before.share) : own
  if (gains <= 1) return last.share
  const tallest = Math.max(...heights)
  const alone = tallest > 0 ? (room - Math.max(0, last.held - last.share * own)) / tallest : 1
  return Math.max(SMALLEST, Math.min(1, alone), last.share + spare / gains)
}

/** The height inside a box, its padding left out. */
function heightIn(box: HTMLElement): number {
  const { paddingTop, paddingBottom } = getComputedStyle(box)
  return box.clientHeight - (Number.parseFloat(paddingTop) || 0) - (Number.parseFloat(paddingBottom) || 0)
}

/** The room of what *box* holds, shared while it is *large*. */
export function useRoom(box: RefObject<HTMLElement | null>, large: boolean): Room {
  const heights = useRef<number[]>([])
  const tried = useRef<Tried[]>([])
  /** The room and what is held in it as they were once it was done: the same, and there is nothing to try. */
  const done = useRef({ room: 0, held: 0 })
  const [share, setShare] = useState(1)
  const [, again] = useState(0)
  const add = useCallback((height: number) => {
    heights.current.push(height)
    return () => void heights.current.splice(heights.current.indexOf(height), 1)
  }, [])

  // At each render, before it is painted: another share is another render, a few at most (TRIES).
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- what it reads is laid out by each render, not told by a value
  useLayoutEffect(() => {
    if (!large || !box.current || heights.current.length === 0) {
      tried.current = []
      done.current = { room: 0, held: 0 }
      // oxlint-disable-next-line react/set-state-in-effect -- known once laid out, as the share is below
      if (share !== 1) setShare(1)
      return
    }
    const [room, held] = [heightIn(box.current), heldBy(box.current)]
    if (room === done.current.room && held === done.current.held) return
    tried.current.push({ share, held })
    const next = shareFor(room, heights.current, tried.current)
    if (next !== share) return setShare(next)
    tried.current = []
    done.current = { room, held }
  })
  // The window has another size, or what is held does (an answer that comes, a message that unfolds): tried again from there,
  // once it is still.
  useLayoutEffect(() => {
    const room = box.current
    if (!large || !room || typeof ResizeObserver === 'undefined') return
    let wait: ReturnType<typeof setTimeout> | undefined
    const sizes = new ResizeObserver(() => {
      clearTimeout(wait)
      wait = setTimeout(() => again((times) => times + 1), STILL)
    })
    const watch = () => {
      for (const each of [room, ...room.children]) sizes.observe(each)
    }
    const items = new MutationObserver(watch)
    watch()
    items.observe(room, { childList: true })
    return () => {
      clearTimeout(wait)
      sizes.disconnect()
      items.disconnect()
    }
  }, [box, large])

  return useMemo(() => ({ share: large ? share : 1, add }), [large, share, add])
}
