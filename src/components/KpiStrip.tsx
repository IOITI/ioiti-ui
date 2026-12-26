import { useId } from 'react'
import type { ReactNode } from 'react'

import type { GoodWhen } from '../lib/change.js'
import { cn } from '../lib/utils.js'
import { MovesContext, StaleContext, useMoves, useStale } from './freshness-context.js'
import { KpiChange } from './KpiChange.js'
import { useMessages } from './locale-context.js'
import { MovingFigure } from './MovingFigure.js'
import { DrawnFigureContext, useSinceSeen } from './since-seen.js'
import { UnderFigure } from './UnderFigure.js'
import { SECTION } from '../lib/recipes.js'

/** One figure of a strip: what KpiTile takes. */
export interface KpiStripItem {
  label: string
  value: ReactNode
  hint?: ReactNode
  /** Its change, signed: a percentage by default (`2.5` is "+2.5%"). */
  change?: number
  goodWhen?: GoodWhen
  changeFormat?: (change: number) => string
}

export interface KpiStripProps {
  items: KpiStripItem[]
  /** Its heading. */
  title?: ReactNode
  /** What the changes are compared with, said once ("Compared with yesterday"). */
  period?: ReactNode
  /** How many side by side on a wide screen: as many as there are figures, six at most, by default. */
  columns?: 2 | 3 | 4 | 5 | 6
  /**
   * The digits that changed move, up as a figure rises and down as it falls, as KpiTile's. By itself in a `QueryState` that
   * says how often it asks (`every`), `false` for figures drawn at once there too. Once the tab is come back to, a figure with
   * a line under it (its change, its hint) says there by how much it changed meanwhile, as KpiTile's.
   */
  animate?: boolean
  /**
   * Its figures are old: what sends them stopped. They are muted, their changes with them, and a screen reader hears that
   * they are stale. By itself in a `QueryState` that says how often it asks (`every`).
   */
  stale?: boolean
  className?: string
}

// Written out whole for Tailwind to find them: two on a phone, three on a tablet, the columns asked from a laptop up.
const COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
}

/**
 * Secondary figures in one panel, divided by hairlines: fewer columns on a narrower screen, the hairlines
 * between them however they wrap (each figure draws its left and top ones, the frame cuts those at its
 * edge).
 */
export function KpiStrip({ items, title, period, columns, animate, stale: givenStale, className }: KpiStripProps) {
  const periodId = useId()
  const { stale, says } = useStale(givenStale)
  const moves = useMoves(animate)
  const shown = columns ?? (Math.min(Math.max(items.length, 2), 6) as 2 | 3 | 4 | 5 | 6)
  return (
    <section className={cn(SECTION, 'min-w-0 text-foreground glass-edge', className)}>
      {(title || period) && (
        <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border/70 px-5 py-3">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {period && (
            <p id={periodId} className="text-xs text-muted-foreground">
              {period}
            </p>
          )}
        </header>
      )}
      <div className="overflow-hidden rounded-[inherit]">
        <MovesContext value={moves}>
          <dl aria-describedby={period ? periodId : undefined} className={cn('-mt-px -ml-px grid', COLUMNS[shown])}>
            {items.map((item) => (
              <Figure key={item.label} {...item} stale={stale} staleSaid={says} />
            ))}
          </dl>
        </MovesContext>
      </div>
    </section>
  )
}

interface FigureProps extends KpiStripItem {
  stale: boolean
  /** Whether a screen reader hears that it is. */
  staleSaid: boolean
}

function Figure({ label, value, hint, change, goodWhen, changeFormat, stale, staleSaid }: FigureProps) {
  const words = useMessages().status
  const { moved, drawn, point } = useSinceSeen()
  return (
    <div className="min-w-0 border-t border-l border-border/70 px-5 py-4" onPointerEnter={() => point(true)} onPointerLeave={() => point(false)}>
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('mt-1.5 text-lg font-semibold tracking-tight', stale && 'text-muted-foreground')}>
        <StaleContext value={stale && 'said'}>
          <DrawnFigureContext value={drawn}>
            <MovingFigure>{value}</MovingFigure>
          </DrawnFigureContext>
        </StaleContext>
        {staleSaid && <span className="sr-only"> ({words.stale})</span>}
      </dd>
      {(change !== undefined || hint) && (
        <dd className="relative mt-1 text-xs text-muted-foreground">
          <UnderFigure moved={moved} goodWhen={change !== undefined && (goodWhen ?? 'up')} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {change !== undefined && <KpiChange change={change} goodWhen={goodWhen} format={changeFormat} className={cn(stale && 'text-muted-foreground')} />}
            {hint && <span>{hint}</span>}
          </UnderFigure>
        </dd>
      )}
    </div>
  )
}
