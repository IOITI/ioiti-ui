// The ground under the row of a list the pointer or the keys are on: one for the list, not one for each row, which goes
// from a row to the next where the eye follows it. The rows never move, nor wait for it. Shared by DropdownMenu,
// SelectMenu, MultiSelect, Combobox, SplitButton and SpotlightSearch. Internal.
import { motion } from 'framer-motion'
import { useLayoutEffect, useState } from 'react'

import { motionTransitions } from '../lib/motion-tokens.js'
import { cn } from '../lib/utils.js'

export interface GlidingGroundProps {
  /**
   * The row marked, none and there is no ground. Read once the list is drawn, in the document: a ref to a row that comes
   * after the ground is not set yet. The list is positioned (`relative`), and its rows too, which stand over their ground.
   */
  row: () => HTMLElement | null | undefined
  /** What the list is made of: `li` in a `ul`. */
  as?: 'div' | 'li'
  /** How far it goes across the list (`inset-x-1`, where that is the rows' own margin). */
  className?: string
}

interface Place {
  row: HTMLElement
  y: number
  height: number
  /** Under a dangerous action (`data-tone="danger"`): without the accent's tint, on which its red reads under 4.5:1. */
  plain: boolean
  /** From another row, it glides. The same row, moved by what is above it, takes its ground along. */
  glides: boolean
}

function placeOf(row: HTMLElement | null | undefined, was: Place | null): Place | null {
  if (!row?.isConnected) return null
  const next = { row, y: row.offsetTop, height: row.offsetHeight, plain: row.dataset.tone === 'danger' }
  if (was && was.row === row && was.y === next.y && was.height === next.height && was.plain === next.plain) return was
  return { ...next, glides: was !== null && was.row !== row }
}

export function GlidingGround({ row, as = 'div', className }: GlidingGroundProps) {
  const [place, setPlace] = useState<Place | null>(null)

  // Measured each time the list is drawn: a row is marked, or what is above it changed.
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- the same place draws nothing again: it ends there
  useLayoutEffect(() => {
    const marked = row()
    // oxlint-disable-next-line react/set-state-in-effect -- where a row stands is known once it is drawn, not before
    setPlace((was) => placeOf(marked, was))
  })

  if (!place) return null
  const Ground = as === 'li' ? motion.li : motion.div
  return (
    <Ground
      aria-hidden
      // In place at first, then from row to row.
      initial={false}
      animate={{ y: place.y, height: place.height }}
      transition={place.glides ? motionTransitions.springSnappy : { duration: 0 }}
      className={cn(
        // Outlined where a browser forces its own colours, which draws no ground.
        'pointer-events-none absolute top-0 rounded-lg bg-surface-hover outline-1 -outline-offset-1 outline-transparent transition-colors',
        !place.plain && 'accent:bg-brand-soft',
        className,
      )}
    />
  )
}
