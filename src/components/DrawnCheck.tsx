import { motion, useReducedMotionConfig } from 'framer-motion'

import { motionTransitions } from '../lib/motion-tokens.js'

/** The props of `DrawnCheck`. */
export interface DrawnCheckProps {
  /** Its size and its colour (`size-4 text-positive`). */
  className?: string
  /** How long it waits before it is drawn, in seconds: what holds it, there first. */
  delay?: number
  /** There at once: what it says was so before it was shown. */
  still?: boolean
  /** In a ring, as a list of checks draws one. */
  round?: boolean
}

/**
 * A check drawn as something is done (saved, copied, sent): its short stroke, then its long one, as a hand does, in 320 ms;
 * there at once where motion is reduced. For the eye alone: what it says is in words beside it, or announced.
 */
export function DrawnCheck({ className, delay = 0, still = false, round = false }: DrawnCheckProps) {
  const reduced = useReducedMotionConfig()
  return (
    <svg
      aria-hidden
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {round && <circle cx={12} cy={12} r={10} />}
      <motion.path
        d={round ? 'm9 12 2 2 4-4' : 'M4 12l5 5L20 6'}
        initial={reduced || still ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ ...motionTransitions.easeSoft, delay }}
      />
    </svg>
  )
}
