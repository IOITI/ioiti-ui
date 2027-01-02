import { createContext, useContext, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import { useFadingEdges } from '../lib/fading-edges.js'
import { TABLE_DENSITY, TABLE_FRAME, TABLE_HEAD_STAYS } from '../lib/recipes.js'
import { useForwardedRef } from '../lib/refs.js'
import { useRoomyHeight } from '../lib/room-to-spare.js'
import { momentText } from '../lib/row-moment.js'
import type { RowMoment } from '../lib/row-moment.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import { LiveRow, LiveRows } from './live-rows.js'
import { useMessages } from './locale-context.js'
import type { RemovalState } from './useRemoval.js'

/**
 * How tight a table is. `regular`: body-size text under a small head, rows apart by a line, for lists of
 * records in a panel. `compact`: the same in small text, for a screen of data that asks for it. `dense`:
 * body-size text in narrow cells, a line above each row, for figures side by side. `tight`: the sizes of
 * `regular` in rows half as tall, a line above each, for a long list of figures a page folds away.
 */
export type TableDensity = 'regular' | 'compact' | 'dense' | 'tight'

const DensityContext = createContext<TableDensity>('regular')
const PartContext = createContext<'head' | 'body' | 'foot'>('body')
/** Whether the frame is capped: its headings then stay in sight. */
const CappedContext = createContext(false)

/** The props of `Table`. */
export interface TableProps extends ComponentProps<'table'> {
  density?: TableDensity
  /** The classes of the frame that scrolls sideways (`hidden sm:block`). */
  wrapperClassName?: string
  /**
   * A frame no taller than this (a number of pixels, or a length: `16rem`): its rows scroll in it, under headings
   * that stay in sight. For a long list in a panel, which would push the rest of the page down.
   */
  maxHeight?: number | string
}

/**
 * A plain table of records or figures, as the pages write them: it scrolls sideways inside its own
 * frame when the screen is narrower than it (give it a `min-w-[40rem]` then), its first column, which
 * names its rows, in sight meanwhile where it takes no more than three fifths of the frame. The frame holds all it
 * scrolls, the text of its cells for screen readers too (`sr-only`, placed absolutely): out of a frame
 * that is not positioned, that text stood beyond the page, which then scrolled sideways onto nothing.
 * While it scrolls and its cells hold no control, the frame is a stop of the keyboard, a region named
 * as the table is ("Table" in the provider's language, where it has no name).
 */
export function Table({ density = 'regular', wrapperClassName, maxHeight: ownMaxHeight, className, children, ...props }: TableProps) {
  const frame = useRef<HTMLDivElement>(null)
  const maxHeight = useRoomyHeight(ownMaxHeight)
  const unnamed = useMessages().table.region
  const region = useScrollRegion(frame, { label: props['aria-label'] ?? unnamed, labelledBy: props['aria-labelledby'] })
  useFadingEdges(frame, { firstStays: true })
  return (
    <div
      ref={frame}
      {...region}
      // Where a row's mark goes (motion.css): past the row, whose text begins at its edge but in the narrow cells of
      // `dense`; and whether the frame scrolls down on purpose.
      data-table-frame={cn(density !== 'dense' && 'flush', maxHeight !== undefined && 'capped')}
      className={cn(TABLE_FRAME, maxHeight !== undefined && 'overflow-y-auto', wrapperClassName)}
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <table
        className={cn(TABLE_DENSITY[density].table, className)}
        {...props}
      >
        <DensityContext.Provider value={density}>
          <CappedContext.Provider value={maxHeight !== undefined}>{children}</CappedContext.Provider>
        </DensityContext.Provider>
      </table>
    </div>
  )
}

/** The props of `TableHead`: a `<thead>`'s. */
export type TableHeadProps = ComponentProps<'thead'>

export function TableHead({ className, children, ...props }: TableHeadProps) {
  const density = useContext(DensityContext)
  return (
    <thead className={cn(TABLE_DENSITY[density].head, className)} {...props}>
      <PartContext.Provider value="head">{children}</PartContext.Provider>
    </thead>
  )
}

/** The props of `TableBody`: a `<tbody>`'s, and whether its rows come and go by themselves. */
export interface TableBodyProps extends ComponentProps<'tbody'> {
  /**
   * Its rows come and go by themselves, as the page polls its server: one that comes is marked for a moment, the others
   * glide to their new place, one that leaves fades first. Each row a child of its own, with a `key` that is its id. What
   * the reader asked for is no news: a `QueryState` around it knows the answer to another question (other days), and the
   * body takes a `key` for each list the page makes itself (a filter of its rows).
   */
  live?: boolean
  /**
   * What `useRemoval` gives: a row removed fades and the others close up, one that Undo brings back is marked in its place.
   * Any other change of the rows is made at once, unless they are `live`. A row's `key` is its item's.
   */
  removal?: RemovalState
}

export function TableBody({ live = false, removal, ref, className, children, ...props }: TableBodyProps) {
  const density = useContext(DensityContext)
  const [body, setBody] = useForwardedRef(ref)
  return (
    <tbody ref={setBody} data-live={live || removal ? '' : undefined} className={cn(TABLE_DENSITY[density].body, className)} {...props}>
      <PartContext.Provider value="body">
        <LiveRows list={body} live={live} removal={removal}>
          {children}
        </LiveRows>
      </PartContext.Provider>
    </tbody>
  )
}

/** The props of `TableFoot`: a `<tfoot>`'s. */
export type TableFootProps = ComponentProps<'tfoot'>

/** What a table's columns come to: its totals, under a full line and in a weight that sets them apart from its rows. */
export function TableFoot({ className, children, ...props }: TableFootProps) {
  const density = useContext(DensityContext)
  return (
    <tfoot className={cn(TABLE_DENSITY[density].foot, className)} {...props}>
      <PartContext.Provider value="foot">{children}</PartContext.Provider>
    </tfoot>
  )
}

/** The props of `TableRow`: a `<tr>`'s, and when it is of. */
export interface TableRowProps extends ComponentProps<'tr'> {
  /**
   * When it is of, for the charts of the `ChartGroup` around it: pointing at the row, or the focus in it, reads that moment
   * in them, and a chart read there lights the row. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still
   * does); under a chart of days, its day.
   */
  moment?: RowMoment | null
}

export function TableRow({ moment, className, ...props }: TableRowProps) {
  const density = useContext(DensityContext)
  const part = useContext(PartContext)
  const recipe = TABLE_DENSITY[density]
  // A row of the foot is set apart by the foot's own line, not by a row's.
  return (
    <LiveRow>
      <tr data-moment={momentText(moment)} className={cn(part === 'head' ? recipe.headRow : part === 'body' ? recipe.row : '', className)} {...props} />
    </LiveRow>
  )
}

interface CellProps {
  /** A figure: on the right, in digits of one width, so that a column of them lines up. */
  numeric?: boolean
  children?: ReactNode
}

/** The props of `TableHeaderCell`: a `<th>`'s, and whether it heads figures. */
export type TableHeaderCellProps = CellProps & ComponentProps<'th'>

/** A column's heading in the head; a row's own heading (its first cell) in the body. */
export function TableHeaderCell({ numeric = false, className, scope, ...props }: TableHeaderCellProps) {
  const recipe = TABLE_DENSITY[useContext(DensityContext)]
  const part = useContext(PartContext)
  const stays = useContext(CappedContext) && part === 'head'
  return (
    <th
      scope={scope ?? (part === 'head' ? 'col' : 'row')}
      className={cn(recipe.headerCell, numeric ? recipe.headerCellNumeric : recipe.headerCellPlain, stays && TABLE_HEAD_STAYS, className)}
      {...props}
    />
  )
}

/** The props of `TableCell`: a `<td>`'s, and whether it holds a figure. */
export type TableCellProps = CellProps & ComponentProps<'td'>

export function TableCell({ numeric = false, className, ...props }: TableCellProps) {
  const recipe = TABLE_DENSITY[useContext(DensityContext)]
  return (
    <td
      className={cn(recipe.cell, numeric && recipe.cellNumeric, className)}
      {...props}
    />
  )
}
