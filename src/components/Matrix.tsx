import { useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { PRESSABLE, TABLE_FRAME } from '../lib/recipes.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import { useLinkComponent } from './link-context.js'
import { useFormat, useMessages } from './locale-context.js'

/** A row or a column of a matrix: what it is called, and the id its figures are asked by. */
export interface MatrixAxisValue {
  id: string
  label: string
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
  /** The cell set apart by a ring, and the word that says why. */
  marked?: MatrixMark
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
const CELL = 'block min-w-20 rounded-lg bg-(--matrix-tint) px-2 py-1.5 text-right tabular-nums ring-1 ring-inset ring-border/50'
const MARKED = 'ring-2 ring-foreground/60'

/**
 * Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two
 * settings, a comparison of things by periods. Colour is never alone: the figure is always written, and the cell set
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. It scrolls sideways
 * in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of a
 * week), an ActivityHeatmap.
 */
export function Matrix({
  rows,
  columns,
  value,
  format,
  scale = 'signed',
  corner,
  marked,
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
  const write = format ?? ((figure: number) => formatNumber(figure, Number.isInteger(figure) ? 0 : 2))

  // The figures' reach: what the strongest tint stands for.
  const figures = rows.flatMap((row) => columns.map((column) => value(row.id, column.id))).filter((figure): figure is number => typeof figure === 'number')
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
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row" className="px-2 text-left text-xs font-medium whitespace-nowrap text-muted-foreground">
                {row.label}
              </th>
              {columns.map((column) => {
                const figure = value(row.id, column.id)
                const isMarked = marked?.row === row.id && marked.column === column.id
                if (typeof figure !== 'number') {
                  return (
                    <td key={column.id}>
                      <span className={cn(CELL, 'text-muted-foreground')}>
                        <span aria-hidden>–</span>
                        <span className="sr-only">{words.noData}</span>
                      </span>
                    </td>
                  )
                }
                const written = write(figure)
                const shade = tint(figure)
                const look = { className: cn(CELL, isMarked && MARKED), style: shade ? ({ '--matrix-tint': shade } as CSSProperties) : undefined }
                // A cell that acts or leads is named by where it stands and what it holds; what it shows comes first.
                const name = words.matrixCell({ row: row.label, column: column.label, value: isMarked ? `${written}, ${marked.label}` : written })
                const href = cellHref?.(row.id, column.id)
                return (
                  <td key={column.id}>
                    {href !== undefined ? (
                      // The application's link, held in context (LinkProvider): the same component at every render.
                      // oxlint-disable-next-line react/static-components
                      <Link href={href} aria-label={name} {...look} className={cn(look.className, 'cursor-pointer hover:ring-border-hover')}>
                        {written}
                      </Link>
                    ) : onCellPress ? (
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={name}
                        onClick={() => onCellPress(row.id, column.id)}
                        {...look}
                        className={cn(look.className, 'w-full hover:ring-border-hover', PRESSABLE)}
                      >
                        {written}
                      </button>
                    ) : (
                      <span {...look}>
                        {written}
                        {isMarked && <span className="sr-only">, {marked.label}</span>}
                      </span>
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
