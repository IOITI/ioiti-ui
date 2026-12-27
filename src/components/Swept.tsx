import { animate, motion, useDragControls, useMotionValue, useReducedMotionConfig } from 'framer-motion'
import type { PointerEvent, ReactNode } from 'react'

import { leaveWords } from '../lib/leave-words.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { sweptTo } from '../lib/sweep.js'

/** How far it goes on, in pixels, as it fades. */
const ON = 120

// Let go of too soon, it comes back as a sheet does.
const SHEET = motionTransitions.springSheet as Record<'stiffness' | 'damping', number>

export interface SweptProps {
  /** The edge it came from: it goes sideways, or back there. */
  edge: 'top' | 'bottom'
  /** Pushed away: it is closed, as by its button. */
  onSwept: () => void
  /** Held, or let go of: its time stops meanwhile. */
  onHeld: (held: boolean) => void
  children: ReactNode
}

/**
 * What can be pushed away by hand: a toast. It follows the finger or the pointer, and goes on its way once pushed far
 * enough, or fast enough; else it comes back. With a mouse, a drag that starts on its words (`data-words`) selects them.
 */
export function Swept({ edge, onSwept, onHeld, children }: SweptProps) {
  const controls = useDragControls()
  const still = useReducedMotionConfig()
  const [x, y] = [useMotionValue(0), useMotionValue(0)]
  const start = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as Element
    if (event.button !== 0 || target.closest('button, a') || (event.pointerType === 'mouse' && target.closest('[data-words]'))) return
    leaveWords()
    controls.start(event)
  }
  return (
    <motion.div
      drag
      dragControls={controls}
      dragListener={false}
      dragDirectionLock
      dragMomentum={false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={{ left: 1, right: 1, top: edge === 'top' ? 1 : 0.06, bottom: edge === 'bottom' ? 1 : 0.06 }}
      dragTransition={{ bounceStiffness: SHEET.stiffness, bounceDamping: SHEET.damping }}
      style={{ x, y }}
      className="touch-none"
      onPointerDown={start}
      onDragStart={() => onHeld(true)}
      onDragEnd={(_, push) => {
        onHeld(false)
        const way = sweptTo(push, edge)
        if (!way) return
        if (!still) {
          const sideways = way === 'left' || way === 'right'
          const on = sideways ? x : y
          void animate(on, on.get() + (way === 'left' || way === 'top' ? -ON : ON), motionTransitions.easeExit)
        }
        onSwept()
      }}
    >
      {children}
    </motion.div>
  )
}
