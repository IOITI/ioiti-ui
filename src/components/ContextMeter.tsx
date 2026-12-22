// What a model's context window holds: how much of it is used, and by what (its instructions, its tools, the
// conversation). The parts fill one meter and are listed under it, one stop of the keyboard; the headline says the
// whole, or the part read: under the pointer, reached by the arrows, or kept there (pressed). It is as tall whatever it
// says: were it taller for one part, the rows would move away from under the pointer that reads them.
import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import { MUTED_COLOUR } from '../lib/chart-colours.js'
import { Dot, useChartFormat } from '../lib/chart-primitives.js'
import { TONE_TEXT } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { MeterBar } from './KpiTile.js'
import { useMessages } from './locale-context.js'
import { partColour } from './meter-parts.js'
import type { MeterTone } from './meter-tones.js'
import { AnimatedNumber } from './ui/animated-number.js'
import { Badge } from './ui/badge.js'

/** A part of what a context window holds. */
export interface ContextPart {
  /** What tells it apart from the others where two could share a label: its label otherwise. */
  key?: string
  /** What it is ("System prompt", "Tools"). */
  label: string
  /** What it takes of the window, in the window's unit (its tokens). */
  value: number
}

/** The shares of a window from which a context meter warns. */
export interface ContextThresholds {
  /** From this share, the window is filling up (a warning): 0.75 by default. */
  warning?: number
  /** From this share, it is nearly full (danger): 0.9 by default. */
  danger?: number
}

/** The props of ContextMeter. */
export interface ContextMeterProps {
  /** What the window can hold, in its unit (tokens). */
  total: number
  /** What it holds now, in the same unit: the parts' sum where it is not given; what the parts leave is a part of its own. */
  used?: number
  /**
   * What it holds, part by part, in the order listed: the first four in the compare colours, those after them in grey.
   * Largest first reads best.
   */
  parts?: ContextPart[]
  /** The model whose window it is, beside its name. */
  model?: string
  /** Its name: "Context window" by default, in the provider's language. */
  label?: string
  /** The shares from which it warns: 0.75 and 0.9 by default. */
  thresholds?: ContextThresholds
  /** What the page does about it, beside the headline (a button that compacts the conversation). */
  action?: ReactNode
  /** How a figure is written: compact, in the locale, by default ("85.2k"). */
  formatValue?: (value: number) => string
  /** The application's own words about the window, under its parts. */
  children?: ReactNode
  /** The classes of its outermost element. */
  className?: string
}

interface Row {
  key: string
  label: string
  value: number
  index: number
}

// The part of what is used that no part given accounts for: a key no application's part has.
const REST = '\u0000rest'

const finite = (value: number | undefined) => (value !== undefined && Number.isFinite(value) ? value : 0)

// The headline's second line: the whole's and a part's in one place, the one not read keeping its room.
const SAID = 'col-start-1 row-start-1 flex min-h-6 flex-wrap items-center gap-x-1.5'

/** How full a model's context window is, and with what, part by part. */
export function ContextMeter({
  total,
  used,
  parts = [],
  model,
  label,
  thresholds,
  action,
  formatValue,
  children,
  className,
}: ContextMeterProps) {
  const words = useMessages()
  const { tick, percent } = useChartFormat()
  const format = formatValue ?? tick
  const labelId = useId()
  const modelId = useId()

  const given = parts.map((part, index) => ({ key: part.key ?? part.label, label: part.label, value: Math.max(0, finite(part.value)), index }))
  const sum = given.reduce((all, part) => all + part.value, 0)
  const whole = used === undefined ? sum : Math.max(0, finite(used))
  const left = whole - sum
  // What the parts leave of what is used is said too, so that the bar holds nothing the list does not name.
  const rows: Row[] =
    given.length > 0 && left > Math.max(whole, 1) * 1e-9
      ? [...given, { key: REST, label: words.chart.otherSegment, value: left, index: given.length }]
      : given
  // What the parts leave is the rest, grey as the parts after the fourth: never a colour of a part of its own.
  const coloured = Math.min(4, given.length)
  const colourOf = (row: Row) => partColour(row.index, coloured)
  const capacity = Math.max(0, finite(total))
  const shareOf = (value: number) => (capacity > 0 ? value / capacity : 0)
  const share = shareOf(whole)

  const warning = thresholds?.warning ?? 0.75
  const danger = thresholds?.danger ?? 0.9
  const state = share >= 1 ? 'full' : share >= danger ? 'nearly' : share >= warning ? 'filling' : null
  const tone: MeterTone = state === 'filling' ? 'warning' : state ? 'danger' : 'neutral'
  const stateWord =
    state === 'full' ? words.ai.contextFull : state === 'nearly' ? words.ai.contextNearlyFull : state ? words.ai.contextFilling : null

  // A part is read under the pointer (a row, or a segment of the bar), else reached by the arrows, else pressed. The
  // focus arriving on the parts reads none (a popover gives it to the first as it opens): the whole stays in sight.
  const [pressed, setPressed] = useState<string | null>(null)
  const [hovered, setHovered] = useState<readonly string[] | null>(null)
  const [reached, setReached] = useState<string | null>(null)
  const [stop, setStop] = useState<string | null>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())

  const known = (key: string | null) => (key !== null && rows.some((row) => row.key === key) ? key : null)
  const pressedKey = known(pressed)
  const read = hovered?.filter((key) => known(key) !== null) ?? []
  const readKeys = read.length > 0 ? read : known(reached) ? [reached as string] : pressedKey ? [pressedKey] : []
  const readRows = rows.filter((row) => readKeys.includes(row.key))
  const reading = readRows.length > 0
  const stopKey = known(stop) ?? pressedKey ?? rows[0]?.key

  const shown = reading ? readRows.reduce((all, row) => all + row.value, 0) : whole
  const readColour = readRows.length === 1 ? colourOf(readRows[0]) : MUTED_COLOUR
  const readLabel = readRows.length === 1 ? readRows[0].label : words.chart.otherSegment
  const free = Math.max(0, capacity - whole)

  const moveTo = (key: string) => {
    // Focused first: the row left loses it, and lets go of what it read, before this one is read.
    buttons.current.get(key)?.focus()
    setStop(key)
    setReached(key)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = Math.max(
      0,
      rows.findIndex((row) => row.key === stopKey),
    )
    const next =
      event.key === 'ArrowDown'
        ? Math.min(at + 1, rows.length - 1)
        : event.key === 'ArrowUp'
          ? Math.max(at - 1, 0)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? rows.length - 1
              : null
    if (next !== null) {
      event.preventDefault()
      moveTo(rows[next].key)
      return
    }
    // Escape lets the part pressed go; with none, it is left to what holds the meter (a popover closes).
    if (event.key === 'Escape' && pressedKey !== null) {
      event.preventDefault()
      event.stopPropagation()
      setPressed(null)
    }
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span id={labelId} className="text-sm text-muted-foreground">
              {label ?? words.ai.contextWindow}
            </span>
            {model && (
              <Badge id={modelId} variant="outline">
                {model}
              </Badge>
            )}
          </div>
          {/* The part read is named beside its figure, on one line: a long name is cut here, never in its row. */}
          <p className="mt-1 flex items-baseline gap-x-1.5">
            <AnimatedNumber value={shown} text={format(shown)} className="shrink-0 text-2xl font-semibold text-foreground" />{' '}
            {reading ? (
              <span className="flex min-w-0 items-baseline gap-x-1.5 text-sm text-foreground">
                <span className="flex self-center">
                  <Dot color={readColour} />
                </span>
                <span className="truncate">{readLabel}</span>
              </span>
            ) : (
              <span className="truncate text-sm text-muted-foreground">{words.ai.contextOf(format(capacity))}</span>
            )}
          </p>
          {/* The whole's share, its state in words beside its colour, and the room left; or the shares of the part read. */}
          <div className="mt-0.5 grid grid-cols-1 text-sm">
            <p aria-hidden={reading || undefined} className={cn(SAID, reading && 'invisible')}>
              <span className={cn('tabular-nums', state ? TONE_TEXT[tone === 'warning' ? 'warning' : 'negative'] : 'text-foreground')}>
                {percent(share * 100)}
              </span>{' '}
              {stateWord && (
                <Badge tone={tone === 'warning' ? 'warning' : 'danger'} dot>
                  {stateWord}
                </Badge>
              )}{' '}
              {free > 0 && <span className="text-muted-foreground">· {words.ai.contextFree({ count: free, text: format(free) })}</span>}
            </p>
            {rows.length > 0 && (
              <p aria-hidden={!reading || undefined} className={cn(SAID, 'tabular-nums', !reading && 'invisible')}>
                <span className="text-foreground">{percent(shareOf(shown) * 100)}</span>{' '}
                <span className="text-muted-foreground">
                  · {words.ai.contextShareOfUsed(percent(whole > 0 ? (shown / whole) * 100 : 0))}
                </span>
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <MeterBar
        ratio={share}
        tone={tone}
        labelledBy={model ? `${labelId} ${modelId}` : labelId}
        parts={rows.map((row) => ({ label: row.label, ratio: shareOf(row.value) }))}
        coloured={coloured}
        active={readRows.map((row) => row.index)}
        onHover={(indices) => setHovered(indices && indices.map((index) => rows[index].key))}
        className="h-2"
      />

      {rows.length > 0 && (
        // One stop of the keyboard: the arrows go from part to part, reading each; Enter or Space keeps one in the headline.
        <div
          role="toolbar"
          aria-orientation="vertical"
          aria-label={words.ai.contextParts}
          onKeyDown={onKeyDown}
          className="-mx-2 flex flex-col"
        >
          {rows.map((row) => {
            const isPressed = row.key === pressedKey
            return (
              <button
                key={row.key}
                ref={(node) => {
                  if (node) buttons.current.set(row.key, node)
                  else buttons.current.delete(row.key)
                }}
                type="button"
                tabIndex={row.key === stopKey ? 0 : -1}
                aria-pressed={isPressed}
                onClick={() => setPressed(isPressed ? null : row.key)}
                onFocus={() => setStop(row.key)}
                onBlur={() => setReached(null)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered([row.key])}
                onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(null)}
                className={cn(
                  'flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors [-webkit-tap-highlight-color:transparent] [@media(hover:hover)]:hover:bg-surface-hover',
                  isPressed && 'bg-surface-hover',
                )}
              >
                {/* Its name is what it shows: its label, its figure, its share; spaces between them for a screen reader. A
                    label is shown whole, on as many lines as it takes: as many as it would pressed, in medium. */}
                <span className="flex h-5 items-center">
                  <Dot color={colourOf(row)} />
                </span>{' '}
                <span
                  data-label={row.label}
                  className="grid min-w-0 flex-1 wrap-anywhere after:invisible after:col-start-1 after:row-start-1 after:font-medium after:content-[attr(data-label)]"
                >
                  <span className={cn('col-start-1 row-start-1', isPressed ? 'font-medium text-foreground' : 'text-text-secondary')}>{row.label}</span>
                </span>{' '}
                <span className="tabular-nums text-foreground">{format(row.value)}</span>{' '}
                <span className="w-11 text-right text-xs/5 tabular-nums text-muted-foreground">{percent(shareOf(row.value) * 100)}</span>
              </button>
            )
          })}
        </div>
      )}

      {children && <div className="text-sm text-muted-foreground">{children}</div>}
    </div>
  )
}
