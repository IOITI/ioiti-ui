import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import { useCallback, useRef } from 'react'
import type { HTMLAttributes, ReactNode, Ref } from 'react'

import { HALF_GONE } from '../lib/crossing.js'
import { useGlidingHeight } from '../lib/gliding-height.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { cn } from '../lib/utils.js'
import type { Way } from '../lib/way.js'
import { Region } from './Region.js'

/** How far from its place a view starts, on the side it is on, in pixels: as a page beside another. */
const BESIDE = 14
const COMES = { ...motionTransitions.easeSoft, delay: HALF_GONE }

export interface PassageProps extends HTMLAttributes<HTMLDivElement> {
  /** What it shows, by a name of its own: another name, and it goes from the one to the other. */
  of: string | number
  /** The side what comes is on, beside what it replaces (`useWay`). */
  way: Way
  children: ReactNode
}

/**
 * A box of which one view at a time is shown (a tab's, a step's), and which goes from one to the next: the next comes from
 * the side it is on as the other fades, without waiting for it, and the box glides to its height. What it shows is in the
 * page, and in use, from the first moment; what leaves is out of reach.
 */
export function Passage({ of, way, children, ...box }: PassageProps) {
  const frame = useRef<HTMLDivElement>(null)
  // The one shown: not the one that leaves, which React lets go of after the other has come.
  const view = useRef<HTMLDivElement>(null)
  const shown = useCallback((element: HTMLDivElement) => {
    view.current = element
    return () => {
      if (view.current === element) view.current = null
    }
  }, [])
  useGlidingHeight(frame, view, { of })
  return (
    // What glides is within the box: a border or a room around the views stays theirs both, the one that leaves in its place.
    <div {...box}>
      <div ref={frame} className="relative data-gliding:overflow-y-clip">
        <AnimatePresence initial={false}>
          <View key={of} ref={shown} way={way}>
            {children}
          </View>
        </AnimatePresence>
      </div>
    </div>
  )
}

function View({ ref, way, children }: { ref: Ref<HTMLDivElement>; way: Way; children: ReactNode }) {
  const here = useIsPresent()
  return (
    <motion.div
      ref={ref}
      aria-hidden={here ? undefined : true}
      inert={!here}
      initial={{ opacity: 0, x: way * BESIDE }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, transition: motionTransitions.easeExit }}
      transition={COMES}
      // Leaving, it stays where it was, over the box as it is by then, and is cut at its edge.
      className={cn(!here && 'absolute inset-0 overflow-y-clip')}
    >
      <Region>{children}</Region>
    </motion.div>
  )
}
