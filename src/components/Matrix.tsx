import { useRef } from 'react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

import { PRESSABLE, TABLE_FRAME } from '../lib/recipes.js'
import { useFadingEdges } from '../lib/fading-edges.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { onlyOne, useSentMark } from '../lib/sent-mark.js'
import { cn } from '../lib/utils.js'
import { Hint } from './Hint.js'
import { useLinkComponent } from './link-context.js'
import { useFormat, useMessages } from './locale-context.js'

/** A row or a column of a matrix: what it is called, and the id its figures are asked by. */
export interface MatrixAxisValue {
  id: string
  label: string
  /**
   * What its heading draws in place of the label: a link to what it is, a badge, a second line. The label stays
   * what its cells are named by.
   */
  header?: ReactNode
}

/** A cell of a matrix, by the ids of its row and its column. */
export interface MatrixCellRef {
  row: string
  column: string
}

/** The cell a matrix sets apart, and what sets it apart, in a word a screen reader hears too ("Best"). */
export interface MatrixMark {
  row: string
  column: string
  label: string
}

/** How a matrix tints its cells: by sign and size, or from its least figure to its most. */
export type MatrixScale = 'signed' | 'unsigned'

/** The props of `Matrix`. */
export interface MatrixProps {
  /** What it shows, for a screen reader: every matrix is named, by this or by `aria-labelledby`. */
  'aria-label'?: string
  /** The id of what names it, where a heading on the page does. */
  'aria-labelledby'?: string
  /** Its rows, in order. */
  rows: readonly MatrixAxisValue[]
  /** Its columns, in order. */
  columns: readonly MatrixAxisValue[]
  /** The figure where a row meets a column, by their ids; nothing where there is none. */
  value: (row: string, column: string) => number | null | undefined
  /**
   * How a figure is written (a percentage, an amount). Without it, the locale's number: a whole one as it is, any
   * other to two decimals.
   */
  format?: (value: number) => string
  /**
   * How the cells are tinted. `signed`, the default: what is above zero in the positive colour, what is below in the
   * negative, each by its size against the largest. `unsigned`: one quiet tone, from the least figure to the most.
   */
  scale?: MatrixScale
  /** What its rows and its columns are, in its corner: "Stop ↓ · Target →". */
  corner?: ReactNode
  /**
   * A second line under a cell's figure, smaller: what the figure rests on ("5 of 7 up, 7 days"). It is part of the
   * cell's name; a cell with nothing may have one too.
   */
  detail?: (row: string, column: string) => string | undefined
  /**
   * The cells whose figure rests on too little to be set against the others: written in the muted colour, never
   * tinted, and left out of what the strongest tint stands for. Say why in `detail`: colour is never alone.
   */
  isCellMuted?: (row: string, column: string) => boolean
  /** The cell set apart by a ring, and the word that says why; several, as a list. */
  marked?: MatrixMark | readonly MatrixMark[]
  /**
   * The cell chosen, where pressing one chooses it (`onCellPress`): its button is said pressed, and marked by a bar along its foot. `null`
   * while none is: each button then says it is not pressed.
   */
  selected?: MatrixCellRef | null
  /** What a cell means, said on hover, on focus and on a tap: a sentence the cell has no room for. */
  cellHint?: (row: string, column: string) => ReactNode
  /** What a cell does when it is pressed: each is then a button, named by its row, its column and its figure. */
  onCellPress?: (row: string, column: string) => void
  /** Where a cell leads: each is then a link, drawn by the application's. `onCellPress` is not read with it. */
  cellHref?: (row: string, column: string) => string | undefined
  /** An action under way, started from a cell: none can be pressed meanwhile. */
  pending?: boolean
  /** The classes of the frame it scrolls sideways in. */
  className?: string
}

/** The strongest a tint gets, as a share of its colour over the surface: text holds 4.5:1 on it in both themes. */
const STRONGEST = 40
/** The same for the one tone of an unsigned scale, which is the text's own colour. */
const STRONGEST_PLAIN = 12

// Its tint is a custom property of its own, which its ground reads: none, and the ground is clear.
// A cell never breaks its figure nor its second line: a column is as wide as its widest cell, and the frame scrolls.
// New figures fade its tint from one strength, or one sign, to the next.
const CELL =
  'block min-w-20 rounded-lg bg-(--matrix-tint) px-2 py-1.5 text-right whitespace-nowrap tabular-nums ring-1 ring-inset ring-border/50 transition-colors duration-300 ease-soft'
const MARKED = 'ring-2 ring-foreground/60'
// A bar along its foot, as a chosen tab has: told at a glance from the ring of a cell set apart, and drawn with it.
// An image over the tint, which is the ground's colour: the two are kept.
const SELECTED = 'bg-[linear-gradient(to_top,var(--foreground)_3px,transparent_3px)]'
// Another cell chosen, or set apart: its bar, its ring, goes there.
const BAR = { className: cn('rounded-lg', SELECTED), bare: { 'background-image': 'none' } }
const RING = { className: cn('rounded-lg ring-inset', MARKED), bare: { '--tw-ring-color': 'transparent' } }

/**
 * Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two
 * settings, a comparison of things by periods. Colour is never alone: the figure is always written, and the cell set
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. A cell may have a second
 * line (what its figure rests on) and a hint, and one that rests on too little is written without a tint. It scrolls
 * sideways in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of
 * a week), an ActivityHeatmap.
 */
export function Matrix({
  rows,
  columns,
  value,
  format,
  scale = 'signed',
  corner,
  detail,
  isCellMuted,
  marked,
  selected,
  cellHint,
  onCellPress,
  cellHref,
  pending = false,
  className,
  ...named
}: MatrixProps) {
  const words = useMessages().chart
  const { formatNumber } = useFormat()
  const Link = useLinkComponent()
  const frame = useRef<HTMLDivElement>(null)
  const region = useScrollRegion(frame, { label: named['aria-label'], labelledBy: named['aria-labelledby'] })
  useFadingEdges(frame, { firstStays: true })
  useSentMark(() => onlyOne(frame.current, '[data-cell~="chosen"]'), BAR)
  useSentMark(() => onlyOne(frame.current, '[data-cell~="marked"]'), RING)
  const write = format ?? ((figure: number) => formatNumber(figure, Number.isInteger(figure) ? 0 : 2))

  const marks: readonly MatrixMark[] = marked === undefined ? [] : 'row' in marked ? [marked] : marked
  // The figures' reach: what the strongest tint stands for. A muted cell's figure is not one of them.
  const figures = rows
    .flatMap((row) => columns.map((column) => (isCellMuted?.(row.id, column.id) ? null : value(row.id, column.id))))
    .filter((figure): figure is number => typeof figure === 'number')
  const most = Math.max(0, ...figures.map((figure) => Math.abs(figure)))
  const least = figures.length ? Math.min(...figures) : 0
  const span = (figures.length ? Math.max(...figures) : 0) - least
  const tint = (figure: number): string | undefined => {
    if (scale === 'unsigned') {
      const share = span > 0 ? Math.round(((figure - least) / span) * STRONGEST_PLAIN) : 0
      return share > 0 ? `color-mix(in oklab, var(--foreground) ${share}%, transparent)` : undefined
    }
    const share = most > 0 ? Math.round((Math.abs(figure) / most) * STRONGEST) : 0
    if (share === 0) return undefined
    return `color-mix(in oklab, var(${figure > 0 ? '--chart-positive' : '--chart-negative'}) ${share}%, transparent)`
  }

  return (
    <div ref={frame} {...region} className={cn(TABLE_FRAME, className)}>
      <table className="border-separate border-spacing-1 text-sm" {...named}>
        <thead>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="px-2 pb-1 text-left font-medium">
              {corner}
            </th>
            {columns.map((column) => (
              <th key={column.id} scope="col" className="px-2 pb-1 text-right font-medium">
                {column.header ?? column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row" className="px-2 text-left text-xs font-medium whitespace-nowrap text-muted-foreground">
                {row.header ?? row.label}
              </th>
              {columns.map((column) => {
                const figure = value(row.id, column.id)
                const mark = marks.find((one) => one.row === row.id && one.column === column.id)
                const isSelected = selected?.row === row.id && selected.column === column.id
                const second = detail?.(row.id, column.id)
                const hint = cellHint?.(row.id, column.id)
                // A hint is reached by the keyboard too: a cell that takes no focus of its own gets a stop for it.
                const hinted = (cell: ReactElement, focusable: boolean) =>
                  hint === undefined || hint === null || hint === false || hint === '' ? (
                    cell
                  ) : (
                    <Hint content={hint} wrap={!focusable} className="flex w-full">
                      {cell}
                    </Hint>
                  )
                const under = second ? <span className="block text-xs font-normal text-muted-foreground">{second}</span> : null
                if (typeof figure !== 'number') {
                  return (
                    <td key={column.id}>
                      {hinted(
                        <span className={cn(CELL, 'w-full text-muted-foreground')}>
                          <span aria-hidden>–</span>
                          <span className="sr-only">{words.noData}</span>
                          {under}
                        </span>,
                        false,
                      )}
                    </td>
                  )
                }
                const written = write(figure)
                const muted = isCellMuted?.(row.id, column.id) ?? false
                const shade = muted ? undefined : tint(figure)
                const look = {
                  'data-cell': cn(isSelected && 'chosen', mark && 'marked') || undefined,
                  className: cn(CELL, muted && 'text-muted-foreground', mark && MARKED, isSelected && SELECTED),
                  style: shade ? ({ '--matrix-tint': shade } as CSSProperties) : undefined,
                }
                // A cell that acts or leads is named by where it stands and what it holds; what it shows comes first.
                const said = [written, mark?.label, second].filter(Boolean).join(', ')
                const name = words.matrixCell({ row: row.label, column: column.label, value: said })
                const body = under ? (
                  <>
                    <span className="block">{written}</span>
                    {under}
                  </>
                ) : (
                  written
                )
                const href = cellHref?.(row.id, column.id)
                return (
                  <td key={column.id}>
                    {href !== undefined
                      ? hinted(
                          // The application's link, held in context (LinkProvider): the same component at every render.
                          // oxlint-disable-next-line react/static-components
                          <Link
                            href={href}
                            aria-label={name}
                            aria-current={isSelected ? 'true' : undefined}
                            {...look}
                            className={cn(look.className, 'w-full cursor-pointer hover:ring-border-hover')}
                          >
                            {body}
                          </Link>,
                          true,
                        )
                      : onCellPress
                        ? hinted(
                            <button
                              type="button"
                              disabled={pending}
                              aria-label={name}
                              aria-pressed={selected === undefined ? undefined : isSelected}
                              onClick={() => onCellPress(row.id, column.id)}
                              {...look}
                              className={cn(look.className, 'w-full hover:ring-border-hover', PRESSABLE)}
                            >
                              {body}
                            </button>,
                            true,
                          )
                        : hinted(
                            <span {...look} aria-current={isSelected ? 'true' : undefined} className={cn(look.className, 'w-full')}>
                              {body}
                              {mark && <span className="sr-only">, {mark.label}</span>}
                            </span>,
                            false,
                          )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
