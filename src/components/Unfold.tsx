import { AnimatePresence, usePresence } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { HTMLAttributes, ReactNode, RefObject } from 'react'

import { foldAway, unfold } from '../lib/unfold.js'
import type { Unfolding } from '../lib/unfold.js'
import { cn } from '../lib/utils.js'
import { Region } from './Region.js'

export interface UnfoldProps extends HTMLAttributes<HTMLElement> {
  /** The element it is, one that may stand where it does (a `span` in a paragraph). */
  as?: 'div' | 'p' | 'span'
  /** What it says; nothing, and what it said folds away. */
  children: ReactNode
}

const nothing = (children: ReactNode) => children == null || typeof children === 'boolean' || children === ''

/**
 * A message that comes into the flow of a page and goes from it (an error under its field), what is around it making room
 * for it. What it says at first is simply there, as is what replaces it while it is there.
 */
export function Unfold({ children, ...box }: UnfoldProps) {
  // Whether it has been drawn before: only what comes then unfolds.
  const drawn = useRef(false)
  useEffect(() => {
    drawn.current = true
    return () => {
      drawn.current = false
    }
  }, [])
  return (
    <AnimatePresence initial={false}>
      {!nothing(children) && (
        <Message key="message" drawn={drawn} {...box}>
          {children}
        </Message>
      )}
    </AnimatePresence>
  )
}

function Message({ as: Box = 'div', drawn, className, children, ...box }: UnfoldProps & { drawn: RefObject<boolean> }) {
  const element = useRef<HTMLElement>(null)
  const [here, gone] = usePresence()
  // Read as it is by then: another at each drawing of what it is in.
  const told = useRef(gone)
  useLayoutEffect(() => {
    told.current = gone
  })
  // Its way in or out; and, asked back on its way out, or out on its way in, where it was left.
  const way = useRef<Unfolding>(null)
  const left = useRef<ReturnType<Unfolding['leave']>>(undefined)
  useLayoutEffect(() => {
    const message = element.current
    if (!message) return
    const from = left.current
    left.current = undefined
    if (here) way.current = drawn.current ? unfold(message, from) : null
    else way.current = foldAway(message, () => told.current?.())
    return () => {
      left.current = way.current?.leave()
      way.current = null
    }
  }, [here, drawn])
  // With no way out, it is gone at once: said once AnimatePresence knows that it leaves, by a layout effect after this one's.
  useEffect(() => {
    if (!here && !way.current) told.current?.()
  }, [here])
  return (
    <Box
      {...box}
      ref={element as RefObject<never>}
      // On its way out it is no longer read.
      aria-hidden={here ? box['aria-hidden'] : true}
      className={cn(className, 'data-gliding:overflow-hidden')}
    >
      <Region>{children}</Region>
    </Box>
  )
}
