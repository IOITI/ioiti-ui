import { useEffect, useRef } from 'react'

import { announce } from '../lib/announce.js'
import type { FreshnessState } from '../lib/freshness.js'
import { cn } from '../lib/utils.js'
import { useFreshness } from './freshness-context.js'
import type { FreshnessSource } from './freshness-context.js'
import { LiveDot } from './LiveDot.js'
import { useMessages } from './locale-context.js'
import { RelativeTime } from './RelativeTime.js'

/** The props of `Freshness`: what it follows, or nothing in a `QueryState` with `every`, which it then reads. */
export interface FreshnessProps extends FreshnessSource {
  /** What it tells of, where a page has more than one: heard before its state ("Positions: cut off"). */
  label?: string
  /** The classes of the line its dot and its words are on. */
  className?: string
}

const DOT: Record<FreshnessState, string> = {
  waiting: 'text-muted-foreground',
  live: 'text-positive',
  late: 'text-muted-foreground',
  cut: 'text-warning',
}

/**
 * Whether what a page shows is live: a dot that beats once for each answer of its server. Once two answers are missing it
 * is grey and says how old the figures are; after six, a failure, no network or a stream closed, that they are cut off,
 * which a screen reader hears, as it does their return. Time spent with the tab hidden is not counted.
 */
export function Freshness({ label, className, ...source }: FreshnessProps) {
  const words = useMessages().status
  const given = Object.values(source).some((each) => each !== undefined)
  const fresh = useFreshness(given ? source : undefined)
  const state = fresh?.state

  const cut = useRef(false)
  useEffect(() => {
    if (state === 'cut' && !cut.current) announce(words.cutOffSaid({ label }))
    if (state === 'live' && cut.current) announce(words.liveAgain({ label }))
    if (state === 'cut' || state === 'live') cut.current = state === 'cut'
  }, [state, label, words])

  if (!fresh || !state) return null
  return (
    <span data-freshness={state} className={cn('inline-flex items-center gap-2 text-xs text-muted-foreground', className)}>
      <LiveDot beat={fresh.at} still={state !== 'live'} className={DOT[state]} />
      {label && <span className="sr-only">{label},</span>}
      {state === 'live' && <span className="font-medium">{words.live}</span>}
      {state === 'cut' && <span className="font-medium text-warning">{words.cutOff}</span>}
      {/* While the next answer is asked for, the age of an old one comes after a moment: the answer is there before it. */}
      {state !== 'live' && fresh.at !== null && (
        <span className={cn(state === 'waiting' && 'animate-reveal [animation-delay:400ms]')}>
          <RelativeTime value={fresh.at} past />
        </span>
      )}
    </span>
  )
}
