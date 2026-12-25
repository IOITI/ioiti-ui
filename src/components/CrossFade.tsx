import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import type { ReactNode, Ref } from 'react'

import { motionTransitions } from '../lib/motion-tokens.js'

/** The one that comes starts as the other is half gone: two texts at full strength in one place are neither's. */
const COMES = { ...motionTransitions.easeSoft, delay: 0.08 }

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
    <AnimatePresence mode="popLayout" initial={false}>
      <Shown key={of} className={className}>
        {children}
      </Shown>
    </AnimatePresence>
  )
}

function Shown({ ref, className, children }: { ref?: Ref<HTMLDivElement>; className?: string; children: ReactNode }) {
  // Leaving, it is no longer read: in a live region, what comes is said alone.
  const here = useIsPresent()
  return (
    <motion.div
      ref={ref}
      aria-hidden={here ? undefined : true}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: motionTransitions.easeExit }}
      transition={COMES}
      className={className}
    >
      {children}
    </motion.div>
  )
}
