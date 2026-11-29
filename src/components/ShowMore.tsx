import type { ReactNode } from 'react'

import { PRESSABLE } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { useFormat, useMessages } from './locale-context.js'

/** The props of `ShowMore`. */
export interface ShowMoreProps {
  /** How many of them are shown. */
  shown: number
  /** How many there are. */
  total: number
  /** Shows them all: its button, while some are left out. */
  onShowAll?: () => void
  /** Shows the first ones alone again: its button, once all are shown. */
  onShowFewer?: () => void
  /** The page's own words for what is shown, in place of "30 of 412 shown." ("The newest 30 of 412 days."). */
  children?: ReactNode
  /** The id of the list or the table it shows more of, which its button is then said to control. */
  controls?: string
  /** The classes of its line. */
  className?: string
}

/**
 * Under a list or a table that is cut short: how many are shown of how many, and a button for the others. A list cut
 * without a word reads as all there is. It draws nothing where all are shown and there is no going back to fewer.
 */
export function ShowMore({ shown, total, onShowAll, onShowFewer, children, controls, className }: ShowMoreProps) {
  const words = useMessages().table
  const { formatNumber } = useFormat()
  const all = shown >= total
  if (all && !onShowFewer) return null
  const press = all ? onShowFewer : onShowAll
  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground', className)}>
      <p className="min-w-0 tabular-nums">
        {children ?? (all ? words.shownAll(formatNumber(total)) : words.shownOf({ shown: formatNumber(shown), total: formatNumber(total) }))}
      </p>
      {press && (
        <button
          type="button"
          onClick={press}
          aria-expanded={all}
          aria-controls={controls}
          className={cn('rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-surface-hover', PRESSABLE)}
        >
          {all ? words.showFewer : words.showAll(formatNumber(total))}
        </button>
      )}
    </div>
  )
}
