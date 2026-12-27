import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import type { ReactNode } from 'react'

import { HALF_GONE } from '../lib/crossing.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { LeavesInPlace } from './LeavesInPlace.js'

const COMES = { ...motionTransitions.easeSoft, delay: HALF_GONE }

export interface CrossFadeProps {
  /** What it shows, by a name of its own: another name, and the one fades out as the other fades in. */
  of: string
  className?: string
  children: ReactNode
}

/**
 * What becomes something else in its place: a status its next one, a title another. What was there from the start is simply
 * there. What it stands in is positioned (`relative`): the one that leaves stays where it was, out of what is laid out.
 */
export function CrossFade({ of, className, children }: CrossFadeProps) {
  return (
    <AnimatePresence initial={false}>
      <Shown key={of} className={className}>
        {children}
      </Shown>
    </AnimatePresence>
  )
}

function Shown({ className, children }: { className?: string; children: ReactNode }) {
  // Leaving, it is no longer read: in a live region, what comes is said alone.
  const here = useIsPresent()
  return (
    <LeavesInPlace>
      <motion.div
        aria-hidden={here ? undefined : true}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: motionTransitions.easeExit }}
        transition={COMES}
        className={className}
      >
        {children}
      </motion.div>
    </LeavesInPlace>
  )
}
