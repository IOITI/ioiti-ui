import { useId } from 'react'
import type { ReactNode } from 'react'

import type { GoodWhen } from '../lib/change.js'
import { useChartFormat } from '../lib/chart-primitives.js'
import { cn } from '../lib/utils.js'
import { MovesContext, StaleContext, useMoves, useStale } from './freshness-context.js'
import { KpiChange } from './KpiChange.js'
import { useMessages } from './locale-context.js'
import { meterSegments, partShare } from './meter-parts.js'
import type { MeterPart } from './meter-parts.js'
import { METER_FILL, METER_TRACK } from './meter-tones.js'
import type { MeterTone } from './meter-tones.js'
import { MovingFigure } from './MovingFigure.js'
import { DrawnFigureContext, useSinceSeen } from './since-seen.js'
import { UnderFigure } from './UnderFigure.js'
import { FADES_IN, KPI_GRID, KPI_GRID_COLUMNS, SECTION_FRAME } from '../lib/recipes.js'
import { useChanged } from '../lib/changed.js'

interface KpiTileBaseProps {
  label: string
  /** The figure. Proportional digits: tabular ones look loose at this size. */
  value: ReactNode
  /** One line of context under the figure (the limit, the period...). */
  hint?: ReactNode
  /**
   * The figure's change, signed and in the tone of what it means: a percentage by default, as the provider's locale
   * writes one (`2.5` is "+2.5%"; "+2,5 %" in French), what `changeFormat` writes otherwise. What it is compared with
   * is said once, by KpiGrid's `period`, or by `hint`.
   */
  change?: number
  /** Which way is good news: `down` for a cost, a latency, a churn. Up by default. */
  goodWhen?: GoodWhen
  /** Writes the change, signed (`(n) => formatMoney(n, 'EUR', true)`, `useFormat()`'s for the provider's locale). */
  changeFormat?: (change: number) => string
  /** The tile that leads a row: two columns wide, its chart beside the figure from a tablet up. */
  lead?: boolean
  /**
   * The digits that changed move, up as the figure rises and down as it falls, its change's with them: where `value` is a
   * text or a number, or a `SignedValue`. By itself in a `QueryState` that says how often it asks (`every`), `false` for a
   * figure drawn at once there too. Once a tab hidden for a minute or more is come back to, the figure says by how much it
   * changed meanwhile, for a few seconds, in place of the line under it.
   */
  animate?: boolean
  /**
   * The figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it is stale.
   * By itself in a `QueryState` that says how often it asks (`every`).
   */
  stale?: boolean
  /** A meter or a sparkline. */
  children?: ReactNode
  className?: string
}

/**
 * What a tile that needs attention is, in the two tones of a status (StatusTone) that ask for it: `warning`, to watch (near
 * a limit); `danger`, to deal with (past it, failing).
 */
type KpiTileTone = 'warning' | 'danger'

/** A tile that needs attention: a faint tint of its tone, and always its word, never the colour alone. */
type KpiTileToneProps =
  | { tone?: undefined; toneLabel?: undefined }
  | {
      /** `warning`, to watch; `danger`, to deal with. */
      tone: KpiTileTone
      /** What the tone says, in a word or two: "Near the limit", "Failing". */
      toneLabel: string
    }

export type KpiTileProps = KpiTileBaseProps & KpiTileToneProps

// Under the content (the tile isolates it): 5 %, its text still at 4.5:1 on every surface of every look.
const TONE_TINT = { warning: 'bg-warning/5', danger: 'bg-negative/5' }
const TONE_BORDER = { warning: 'border-warning/40', danger: 'border-negative/40' }
const TONE_TEXT = { warning: 'text-warning', danger: 'text-negative' }

export function KpiTile({
  label,
  value,
  hint,
  change,
  goodWhen,
  changeFormat,
  lead = false,
  animate,
  stale: givenStale,
  tone,
  toneLabel,
  children,
  className,
}: KpiTileProps) {
  const words = useMessages().status
  const { stale, says } = useStale(givenStale)
  const moves = useMoves(animate)
  const toned = useChanged(tone)
  const { moved, drawn, point } = useSinceSeen()
  const lined = change !== undefined || Boolean(hint)
  const tile = (
    <div
      onPointerEnter={() => point(true)}
      onPointerLeave={() => point(false)}
      className={cn(
        SECTION_FRAME, 'transition-[border-color] duration-300 ease-soft relative isolate flex min-h-[7.5rem] min-w-0 flex-col p-4 sm:p-5 glass-tile glass-edge',
        lead && 'col-span-2 sm:flex-row sm:items-end sm:gap-6',
        // A tile that needs attention has no glow under glass: its tint and the glow together took its text under 4.5:1.
        tone && cn(TONE_BORDER[tone], '[--glass-tile-glow:transparent]'),
        className,
      )}
    >
      {/* There without a tone too, clear: the tint comes and goes in a fade. */}
      <div aria-hidden className={cn('pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-colors duration-300 ease-soft', tone && TONE_TINT[tone])} />
      <div className={cn('min-w-0', lead && 'sm:flex-1')}>
        {/* The tone's word goes under the label where both do not fit (a tile of a phone's two columns). */}
        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <p className="min-w-0 text-xs text-muted-foreground">{label}</p>
          {tone && (
            <p className={cn('inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', toned && FADES_IN, TONE_TEXT[tone])}>
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              {toneLabel}
            </p>
          )}
        </div>
        <p className={cn('mt-2 text-xl font-semibold tracking-tight transition-colors duration-300 sm:text-2xl', lead && 'sm:text-3xl', stale && 'text-muted-foreground')}>
          <DrawnFigureContext value={drawn}>
            <MovingFigure>{value}</MovingFigure>
          </DrawnFigureContext>
          {says && <span className="sr-only"> ({words.stale})</span>}
        </p>
        {lined && (
          <p className="relative mt-1 text-xs text-muted-foreground">
            <UnderFigure moved={moved} goodWhen={change !== undefined && (goodWhen ?? 'up')} className={change === undefined ? 'block' : 'flex flex-wrap items-center gap-x-2 gap-y-0.5'}>
              {change === undefined ? (
                hint
              ) : (
                <>
                  <KpiChange change={change} goodWhen={goodWhen} format={changeFormat} className={cn(stale && 'text-muted-foreground')} />
                  {hint && <span>{hint}</span>}
                </>
              )}
            </UnderFigure>
          </p>
        )}
        {/* Without a line, there is room for one, but over what the tile holds. */}
        {!lined && !children && (
          <div className="relative">
            <UnderFigure moved={moved} />
          </div>
        )}
      </div>
      {children && <div className={cn('mt-auto pt-3', lead && 'sm:mt-0 sm:min-w-0 sm:flex-1 sm:pt-0')}>{children}</div>}
    </div>
  )
  // It says once that it is stale, of the figures in it too (a SignedValue as its value).
  return (
    <StaleContext value={stale && 'said'}>
      <MovesContext value={moves}>{tile}</MovesContext>
    </StaleContext>
  )
}

/** The props of `Meter`. */
export interface MeterProps {
  /** 0 to 1. */
  ratio: number
  tone?: MeterTone
  label: string
  /** What the two ends of the bar stand for, written under it. */
  scale?: [string, string]
  /**
   * What fills it, part by part, in their order: the first four in the compare colours, those after them one grey
   * segment. They share the fill (`ratio`) in proportion to their own ratios; the tone then tints the track alone.
   */
  parts?: MeterPart[]
}

interface MeterBarProps {
  ratio: number
  tone: MeterTone
  /** Its name; or the elements that name it (`labelledBy`, their ids). */
  label?: string
  labelledBy?: string
  parts?: readonly MeterPart[]
  /** How many of the parts take a compare colour, four at most: fewer where the last is what the others leave. */
  coloured?: number
  /** The parts set apart, by their index among the parts: the segments that draw none of them fade. */
  active?: readonly number[] | null
  /** Told of the parts a segment draws while the pointer is on it, and of none once it leaves. */
  onHover?: (parts: number[] | null) => void
  /** Its track's own classes (a height). */
  className?: string
}

/**
 * The bar of a meter, its fill or its parts: Meter's, and ContextMeter's, which sets a part apart. Not one of the
 * package's exports.
 */
export function MeterBar({ ratio, tone, label, labelledBy, parts, coloured, active = null, onHover, className }: MeterBarProps) {
  const words = useMessages().chart
  const { percent } = useChartFormat()
  const clamped = Math.min(Math.max(Number.isFinite(ratio) ? ratio : 0, 0), 1)
  const segments = parts && parts.length > 0 ? meterSegments(parts, coloured) : null
  const shares = parts?.reduce((sum, part) => sum + partShare(part), 0) ?? 0
  // Each part said with its share of the whole, the fill shared between them as the bar draws it.
  const valueText =
    segments && parts
      ? words.meterParts({
          share: percent(clamped * 100),
          parts: parts.map((part) => ({ label: part.label, share: percent(shares > 0 ? (clamped * partShare(part) * 100) / shares : 0) })),
        })
      : undefined
  return (
    <div
      role="meter"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuetext={valueText}
      className={cn('h-1.5 w-full overflow-hidden rounded-full transition-colors duration-300 ease-soft', METER_TRACK[tone], className)}
    >
      {segments ? (
        // The parts share the fill a hair apart, so that each colour reads on its own; a new ratio slides them too.
        <div
          className="flex h-full gap-0.5 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-soft"
          style={{ width: `${clamped * 100}%` }}
        >
          {segments.map((segment) => (
            <div
              key={segment.parts.join('-')}
              className={cn(
                'h-full min-w-0.5 rounded-full transition-opacity duration-150 ease-soft',
                'motion-safe:transition-[flex-grow,opacity] motion-safe:duration-300',
                active && active.length > 0 && !segment.parts.some((part) => active.includes(part)) && 'opacity-35',
              )}
              style={{ flexGrow: segment.weight, flexBasis: 0, backgroundColor: segment.colour }}
              onPointerEnter={onHover && ((event) => event.pointerType === 'mouse' && onHover(segment.parts))}
              onPointerLeave={onHover && ((event) => event.pointerType === 'mouse' && onHover(null))}
            />
          ))}
        </div>
      ) : (
        // A new ratio slides to its place: the change is seen.
        <div
          className={cn('h-full rounded-full transition-colors duration-300 ease-soft motion-safe:transition-[width,background-color]', METER_FILL[tone])}
          style={{ width: `${clamped * 100}%` }}
        />
      )}
    </div>
  )
}

/** A single ratio against a limit; or what fills it, part by part (a window's prompt, tools and conversation). */
export function Meter({ ratio, tone = 'neutral', label, scale, parts }: MeterProps) {
  return (
    <div>
      <MeterBar ratio={ratio} tone={tone} label={label} parts={parts} />
      {scale && (
        <div aria-hidden className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
          <span>{scale[0]}</span>
          <span>{scale[1]}</span>
        </div>
      )}
    </div>
  )
}

/** The props of `KpiGrid`. */
export interface KpiGridProps {
  /** How many tiles side by side on a wide screen (1280 px; three from 1024 for five or six): four by default. */
  columns?: 2 | 3 | 4 | 5 | 6
  /**
   * What the tiles' changes are compared with, said once above the row ("Compared with yesterday"), not in
   * every tile; a screen reader hears it with the tiles.
   */
  period?: ReactNode
  /** The grid's own classes. */
  className?: string
  children: ReactNode
}

/**
 * Tiles side by side: two on a phone, four (or the columns asked) from a wide screen (1280 px) up. A lead
 * tile takes two of them, a whole row on a phone. Under glass, each of four tiles in a row has its glow
 * from another corner (glass.css).
 */
export function KpiGrid({ columns = 4, period, className, children }: KpiGridProps) {
  const periodId = useId()
  const grid = (
    <div
      role={period ? 'group' : undefined}
      aria-describedby={period ? periodId : undefined}
      className={cn(KPI_GRID, KPI_GRID_COLUMNS[columns], className)}
    >
      {children}
    </div>
  )
  if (!period) return grid
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p id={periodId} className="text-xs text-muted-foreground">
        {period}
      </p>
      {grid}
    </div>
  )
}
