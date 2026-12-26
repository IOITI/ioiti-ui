import { createContext, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { foldBehind, unfold } from '../lib/unfold.js'
import type { Unfolding } from '../lib/unfold.js'

/**
 * Whether the part of the page around it has been drawn already (`Region`): what comes in it then finds everything in its
 * place. `null` where nothing says so, a component drawn alone.
 */
export const RegionContext = createContext<RefObject<boolean> | null>(null)

/** A part whose own items make room as they come and go (a `Room`): a message among them is moved with them, never by itself. */
export const MAKES_ROOM: RefObject<boolean> = { current: false }

/**
 * A message the application draws under a condition of its own (`{error && <Alert>…</Alert>}`), nothing around it. One that
 * comes into a part of the page already drawn unfolds, what is around it making room; one that came with that part is simply
 * there. One that is taken out folds away where it was, unless its part goes with it. *folded* is told once it has.
 */
export function useRoomMade(box: RefObject<HTMLElement | null>, folded?: () => void): void {
  const region = useContext(RegionContext)
  const told = useRef(folded)
  useEffect(() => {
    told.current = folded
  })
  // Where it was left on its way in: React draws a new part twice in development (StrictMode).
  const left = useRef<ReturnType<Unfolding['leave']>>(undefined)
  const before = useRef<Node>(null)
  useLayoutEffect(() => {
    before.current = box.current?.previousSibling ?? null
  })
  useLayoutEffect(() => {
    const message = box.current
    if (!message) return
    const way = region?.current ? unfold(message, left.current) : null
    left.current = undefined
    return () => {
      left.current = way?.leave()
      // A part that goes says so before what is in it is taken out: read as it is by then.
      // oxlint-disable-next-line react-hooks/exhaustive-deps
      if (region?.current ?? true) foldBehind(message, { before: before.current, from: left.current, gone: () => told.current?.() })
    }
  }, [box, region])
}

/** What holds the place of an answer (a skeleton): what is drawn as it leaves came with the answer, not after it. */
export function useHoldsPlace(): void {
  const region = useContext(RegionContext)
  useLayoutEffect(
    () => () => {
      if (!region?.current) return
      region.current = false
      // Once React has drawn what takes its place.
      queueMicrotask(() => {
        region.current = true
      })
    },
    [region],
  )
}
