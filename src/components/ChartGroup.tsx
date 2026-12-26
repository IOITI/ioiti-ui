import { useMemo, useRef, useState } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'

import { ChartGroupContext, createReadStore } from '../lib/chart-group.js'
import type { ChartSpan } from '../lib/chart-group.js'
import { useControllableState } from '../lib/controllable.js'

/** The props of `ChartGroup`. */
export interface ChartGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** The stretch of time every `LineChart` in it shows; `null` for all they have. */
  span?: ChartSpan | null
  /** The one they show first, left to the group: `null` for all, and one can be chosen. */
  defaultSpan?: ChartSpan | null
  /** Told of the stretch chosen in one of them, `null` once the whole is back. */
  onSpanChange?: (span: ChartSpan | null) => void
  /** The charts, and whatever stands among them. */
  children: ReactNode
}

/**
 * Charts read together: the moment pointed at in one is read in all of them, with its line, its dots and its figures; a
 * stretch of time chosen in one (`span`, `defaultSpan` or `onSpanChange` given) is chosen in all. For `LineChart`,
 * `FanChart` and `CandlestickChart` over the same axis. A chart that has nothing near that moment says nothing.
 */
export function ChartGroup({ span: givenSpan, defaultSpan, onSpanChange, children, ...box }: ChartGroupProps) {
  const [store] = useState(createReadStore)
  const element = useRef<HTMLDivElement>(null)
  const chooses = givenSpan !== undefined || defaultSpan !== undefined || onSpanChange !== undefined
  const [span, setSpan] = useControllableState<ChartSpan | null>(givenSpan, defaultSpan ?? null, onSpanChange)
  const group = useMemo(() => ({ store, box: element, span: chooses ? span : undefined, setSpan }), [store, chooses, span, setSpan])
  return (
    <ChartGroupContext value={group}>
      <div {...box} ref={element}>
        {children}
      </div>
    </ChartGroupContext>
  )
}
