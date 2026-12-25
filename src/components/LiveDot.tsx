import { useBeat } from '../lib/beat.js'
import { cn } from '../lib/utils.js'

interface LiveDotProps {
  /** What changes with each answer: its moment, a count. A ring leaves the dot once as it does. */
  beat: number | string | null
  /** No ring leaves it: nothing answers, or the page is paused. */
  still?: boolean
  /** Its colour, a text's (`text-positive`). */
  className?: string
}

/**
 * The dot beside "Live": it beats once for each answer, where a dot that pulses for ever would say the same of a server
 * that stopped. Hidden from screen readers: a word says it beside it. Not one of the package's exports.
 */
export function LiveDot({ beat, still = false, className }: LiveDotProps) {
  const { beating, onAnimationEnd } = useBeat(beat, still)
  return (
    <span aria-hidden className={cn('relative inline-flex size-2 shrink-0', className)}>
      {beating && (
        <span data-beat className="absolute inset-0 rounded-full bg-current opacity-0 motion-safe:animate-beat" onAnimationEnd={onAnimationEnd} />
      )}
      <span className="relative size-2 rounded-full bg-current" />
    </span>
  )
}
