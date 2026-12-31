import type { ReactNode } from 'react'

import { COLUMNS_GRID, COLUMNS_LAYOUT, COLUMNS_ROOM, COLUMNS_ROOM_LAYOUT } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'

/** The props of `Columns`. */
export interface ColumnsProps {
  /** Its parts, each a column (a Panel, a chart, a list). */
  children: ReactNode
  /**
   * How the columns share the width: two equal (`halves`, the default), three (`thirds`), a main column and a side of
   * 18rem after it (`main-side`) or before it (`side-main`).
   */
  layout?: 'halves' | 'thirds' | 'main-side' | 'side-main'
  /** The width they stand side by side from (768, 1024 or 1280 px): one under the other below it. `lg` by default. */
  from?: 'md' | 'lg' | 'xl'
  /**
   * What `from` is a width of: the window (the default), or the room the columns have (`room`: 672, 896 or 1152 px of it),
   * for a page that a sheet pushes aside, or a part the reader resizes. A part of theirs shown only on one side of it follows
   * the same room (`@4xl:hidden`, `@max-4xl:hidden` with `lg`).
   */
  by?: 'window' | 'room'
  /** The gap of a panel's parts (`compact`), where the page's is too wide: inside a Panel. */
  density?: 'compact'
  /** Its own classes. */
  className?: string
}

/**
 * Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or a list and its
 * side. At the page's gap, which the parts one under the other keep.
 */
export function Columns({ children, layout = 'halves', from = 'lg', by = 'window', density, className }: ColumnsProps) {
  const columns = (by === 'room' ? COLUMNS_ROOM_LAYOUT : COLUMNS_LAYOUT)[layout][from]
  const grid = <div className={cn(COLUMNS_GRID[density === 'compact' ? 'compact' : 'page'], columns, className)}>{children}</div>
  return by === 'room' ? <div className={COLUMNS_ROOM}>{grid}</div> : grid
}
