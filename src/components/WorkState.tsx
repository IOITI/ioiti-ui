import { AnimatePresence, motion, useIsPresent, usePresenceData } from 'framer-motion'
import { useLayoutEffect, useRef } from 'react'
import type { ReactNode, Ref } from 'react'

import { announce } from '../lib/announce.js'
import { HALF_GONE } from '../lib/crossing.js'
import { glideSize, sizeOf } from '../lib/gliding-size.js'
import { comeInTurn } from '../lib/in-turn.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { PAGE_STACK } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'
import { WorkEndedContext } from './work-context.js'

/** How long work that ended well stays in sight, its bar filling to its end and its check drawn, in seconds. */
const HOLD = 0.22
/** How far under its place each block of a result starts, in pixels. */
const RISE = 8

/** The props of `WorkState`. */
export interface WorkStateProps {
  /** Whether the work is under way: `work` is then what is shown. */
  pending: boolean
  /** Whether it ended well. Not while it runs, nor once it failed or was stopped. */
  done: boolean
  /** The work as it runs: its ProgressBar, what it is at, the button that stops it. */
  work: ReactNode
  /** What it leaves: its result; what went wrong once it failed; what starts it, before it has run. */
  children: ReactNode
  /** What a screen reader hears as it ends well ("Report ready"); "Finished" by default, in the provider's language. */
  doneText?: string
  /** The classes of the box its parts are in, the work's and the result's alike: a page's column by default. */
  className?: string
}

/**
 * Work that ends in front of the reader and leaves something: a run that gives its report, an import its rows. Ended well,
 * the bar of the work fills to its end and a check is drawn, then the box opens to its result, whose blocks come one after
 * the other; the result is in the page from the first moment. Failed or stopped, what it leaves takes the work's place in a
 * fade. Over before it was shown: the result alone, at once. The focus, where it was on a button of the work, goes to what
 * it left.
 */
export function WorkState({ pending, done, work, children, doneText, className }: WorkStateProps) {
  const words = useMessages().status
  const root = useRef<HTMLDivElement>(null)
  const running = useRef<HTMLDivElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const was = useRef(pending)
  const said = doneText ?? words.finished

  // As the work ends, before the browser draws it: the box still at the size it had, the focus still where it was.
  useLayoutEffect(() => {
    const ended = was.current && !pending
    was.current = pending
    if (!ended || !root.current || !running.current || !result.current) return
    // First of all: the work is inert by now, and a browser may let go of the focus in it as soon as a size is read.
    const held = running.current.contains(document.activeElement)
    const fades = done ? HOLD * 1000 : 0
    glideSize(root.current, 'height', sizeOf(running.current, 'height'), { delay: fades })
    comeInTurn(result.current, { y: done ? RISE : 0, delay: fades + HALF_GONE * 1000 })
    if (held) result.current.focus({ preventScroll: true })
    if (done) announce(said)
  }, [pending, done, said])

  const box = cn(PAGE_STACK, className)
  return (
    // Cut under its edge while it opens, never at its sides, where the shadow of a card shows.
    <div ref={root} className="relative data-gliding:overflow-y-clip">
      {!pending && (
        <div ref={result} tabIndex={-1} className={cn(box, 'outline-none')}>
          {children}
        </div>
      )}
      <AnimatePresence initial={false} custom={done}>
        {pending && (
          <Work key="work" ref={running} className={box}>
            {work}
          </Work>
        )}
      </AnimatePresence>
    </div>
  )
}

/** The work as it runs, then, over, as it was last drawn: over its result, out of reach, until it has faded. */
function Work({ ref, className, children }: { ref: Ref<HTMLDivElement>; className: string; children: ReactNode }) {
  const here = useIsPresent()
  const done = usePresenceData() === true
  return (
    <motion.div
      ref={ref}
      aria-hidden={here ? undefined : true}
      animate={{ opacity: 1 }}
      exit="over"
      variants={{ over: (well: boolean) => ({ opacity: 0, transition: { ...motionTransitions.easeExit, delay: well ? HOLD : 0 } }) }}
      className={cn(!here && 'absolute inset-x-0 top-0 z-1')}
    >
      {/* Inert under a frame that is not: a press meant for its Stop button, a moment late, falls on nothing. */}
      <div inert={!here} className={className}>
        <WorkEndedContext value={!here && done}>{children}</WorkEndedContext>
      </div>
    </motion.div>
  )
}
