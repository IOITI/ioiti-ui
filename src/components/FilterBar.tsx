import type { ReactNode } from 'react'

import { FILTER_BAR } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { Room } from './Room.js'

/** The props of `FilterBar`. */
export interface FilterBarProps {
  /** The controls at its start: tabs, filters, a search, fields with their labels. */
  children: ReactNode
  /** The controls at its end (a range of days, an export, a line of how fresh the page is): pushed apart, going under on a phone. */
  end?: ReactNode
  /** How the controls stand: centred (`center`, the default), or their bottoms in a line (`end`), for fields with a label above. */
  align?: 'center' | 'end'
  /** What its controls are about, for a screen reader ("Narrow the list"): it is then a group of that name. */
  label?: string
  /** Its own classes. */
  className?: string
}

/**
 * The controls that govern what is under them, in one row that wraps: the tabs, the filters, the search of a list;
 * then, at its end, a range of days or an export. Above a page's content (under its PageHeader), or in a panel.
 */
export function FilterBar({ children, end, align = 'center', label, className }: FilterBarProps) {
  const named = label ? { role: 'group' as const, 'aria-label': label } : {}
  if (end === undefined || end === null || end === false) {
    return (
      <Room {...named} className={cn(FILTER_BAR[align], className)}>
        {children}
      </Room>
    )
  }
  return (
    <div {...named} className={cn(FILTER_BAR[align], FILTER_BAR.split, className)}>
      <Room className={FILTER_BAR.start[align]}>{children}</Room>
      <div className={FILTER_BAR.ends}>{end}</div>
    </div>
  )
}
