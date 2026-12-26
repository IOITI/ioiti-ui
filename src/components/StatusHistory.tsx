import { useRef } from 'react'

import { useSlidingStrip } from '../lib/sliding-strip.js'
import { summariseStatusHistory } from '../lib/status-history.js'
import type { StatusHistorySlot, StatusHistoryUnit } from '../lib/status-history.js'
import type { HealthStatus } from '../lib/health.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'

// The tones keep their colours, in every accent.
const BLOCK: Record<HealthStatus, string> = {
  ok: 'bg-positive',
  warning: 'bg-warning',
  down: 'bg-negative',
  unknown: 'bg-foreground/15',
  disabled: 'bg-foreground/10',
}

export interface StatusHistoryProps {
  /** One slot of time each, the oldest first. */
  slots: StatusHistorySlot[]
  /** What the strip is the history of ("API, the last 24 hours"): its name for a screen reader. */
  label: string
  /** What one slot is called, and more than one, in the application's language: hour and hours in the provider's by default. */
  unit?: StatusHistoryUnit
  /** The strip in words, in place of the one written from its slots ("23 hours up, 1 degraded at 14:00"). */
  summary?: string
  /** What its two ends stand for, written under it ("24 h ago", "Now"). */
  scale?: [string, string]
  className?: string
}

/**
 * The uptime strip: one block per slot of time, coloured by its state, and the whole said in words for a
 * screen reader, which reads the strip as one picture. The colours are never alone: the words carry them, the
 * provider's language's.
 */
export function StatusHistory({ slots, label, unit, summary, scale, className }: StatusHistoryProps) {
  const words = useMessages().status
  const said = summary ?? summariseStatusHistory(slots, unit, words)
  const strip = useRef<HTMLDivElement>(null)
  // As a slot of time passes, the strip moves along by its block.
  const blocks = slots.map((slot) => ({ at: slot.at, className: cn('min-w-[2px] flex-1 rounded-[3px] transition-colors duration-300 ease-soft', BLOCK[slot.status]) }))
  useSlidingStrip(strip, blocks)
  return (
    <div className={cn('min-w-0', className)}>
      <div className="overflow-x-clip">
        <div ref={strip} role="img" aria-label={words.historyName({ label, summary: said })} className="relative flex h-8 gap-[2px]">
          {/* A block is a place of the strip: a state that changes fades to the one that comes to stand there. */}
          {blocks.map((block, index) => (
            <span key={index} className={block.className} />
          ))}
        </div>
      </div>
      {scale && (
        <div aria-hidden className="mt-1.5 flex justify-between text-xs tabular-nums text-muted-foreground">
          <span>{scale[0]}</span>
          <span>{scale[1]}</span>
        </div>
      )}
    </div>
  )
}
