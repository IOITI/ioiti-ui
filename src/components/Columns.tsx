import type { ReactNode } from 'react'

import { COLUMNS_GRID, COLUMNS_LAYOUT } from '../lib/recipes.js'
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
  /** The gap of a panel's parts (`compact`), where the page's is too wide: inside a Panel. */
  density?: 'compact'
  /** Its own classes. */
  className?: string
}

/**
 * Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or a list and its
 * side. At the page's gap, which the parts one under the other keep.
 */
export function Columns({ children, layout = 'halves', from = 'lg', density, className }: ColumnsProps) {
  return <div className={cn(COLUMNS_GRID[density === 'compact' ? 'compact' : 'page'], COLUMNS_LAYOUT[layout][from], className)}>{children}</div>
}
