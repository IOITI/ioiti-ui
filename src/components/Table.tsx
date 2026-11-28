import { createContext, useContext, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import { TABLE_DENSITY, TABLE_FRAME } from '../lib/recipes.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'

/**
 * How tight a table is. `regular`: body-size text under a small head, rows apart by a line, for lists of
 * records in a panel. `compact`: the same in small text, for a screen of data that asks for it. `dense`:
 * body-size text in narrow cells, a line above each row, for figures side by side.
 */
export type TableDensity = 'regular' | 'compact' | 'dense'

const DensityContext = createContext<TableDensity>('regular')
const PartContext = createContext<'head' | 'body'>('body')

/** The props of `Table`. */
export interface TableProps extends ComponentProps<'table'> {
  density?: TableDensity
  /** The classes of the frame that scrolls sideways (`hidden sm:block`). */
  wrapperClassName?: string
}

/**
 * A plain table of records or figures, as the pages write them: it scrolls sideways inside its own
 * frame when the screen is narrower than it (give it a `min-w-[40rem]` then). The frame holds all it
 * scrolls, the text of its cells for screen readers too (`sr-only`, placed absolutely): out of a frame
 * that is not positioned, that text stood beyond the page, which then scrolled sideways onto nothing.
 * While it scrolls and its cells hold no control, the frame is a stop of the keyboard, a region named
 * as the table is ("Table" in the provider's language, where it has no name).
 */
export function Table({ density = 'regular', wrapperClassName, className, children, ...props }: TableProps) {
  const frame = useRef<HTMLDivElement>(null)
  const unnamed = useMessages().table.region
  const region = useScrollRegion(frame, { label: props['aria-label'] ?? unnamed, labelledBy: props['aria-labelledby'] })
  return (
    <div ref={frame} {...region} className={cn(TABLE_FRAME, wrapperClassName)}>
      <table
        className={cn(TABLE_DENSITY[density].table, className)}
        {...props}
      >
        <DensityContext.Provider value={density}>{children}</DensityContext.Provider>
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

/** The props of `TableBody`: a `<tbody>`'s. */
export type TableBodyProps = ComponentProps<'tbody'>

export function TableBody({ className, children, ...props }: TableBodyProps) {
  const density = useContext(DensityContext)
  return (
    <tbody className={cn(TABLE_DENSITY[density].body, className)} {...props}>
      <PartContext.Provider value="body">{children}</PartContext.Provider>
    </tbody>
  )
}

/** The props of `TableRow`: a `<tr>`'s. */
export type TableRowProps = ComponentProps<'tr'>

export function TableRow({ className, ...props }: TableRowProps) {
  const density = useContext(DensityContext)
  const part = useContext(PartContext)
  const recipe = TABLE_DENSITY[density]
  return <tr className={cn(part === 'head' ? recipe.headRow : recipe.row, className)} {...props} />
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
  return (
    <th
      scope={scope ?? (part === 'head' ? 'col' : 'row')}
      className={cn(recipe.headerCell, numeric ? recipe.headerCellNumeric : recipe.headerCellPlain, className)}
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
