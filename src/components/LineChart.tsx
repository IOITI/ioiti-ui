import { motion, useReducedMotionConfig } from 'framer-motion'
import { useCallback, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import { GRID_COLOUR, AXIS_COLOUR, seriesColours } from '../lib/chart-colours.js'
import { detailsText } from '../lib/chart-details.js'
import type { ChartDetail } from '../lib/chart-details.js'
import { Tooltip, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js'
import { formatTimeTick, niceDomain, timeTicks } from '../lib/chart-scale.js'
import { monotonePath } from '../lib/dashboard-chart-utils.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { devWarn } from '../lib/dev.js'
import { cn } from '../lib/utils.js'
import { ChartLegend } from './ChartLegend.js'
import { useLocale, useMessages } from './locale-context.js'
import { METER_COLOUR } from './meter-tones.js'
import type { MeterTone } from './meter-tones.js'

type Moment = number | string | Date

export interface LineSeries {
  key: string
  label: string
  /** A colour of its own; the design's otherwise (one series in the series colour, four compared in theirs). */
  color?: string
  /** Drawn dashed: a benchmark, a forecast. */
  dashed?: boolean
}

/** A moment (`t`: milliseconds, a `Date` or an ISO string) and each series' value then; `null` is a gap. */
export type LinePoint = { t: Moment } & Record<string, Moment | number | null>

export interface LineReference {
  value: number
  label?: string
  /** A limit's tone: `danger` for one not to cross, `warning` for one to watch. */
  tone?: MeterTone
}

export interface LineMarker {
  t: Moment
  label: string
}

export interface LineChartProps {
  data: LinePoint[]
  series: LineSeries[]
  /** An area under the line, for a single series. */
  area?: boolean
  /**
   * The series drawn as areas, each on the one under it, the first at the bottom, from zero: the parts of a total over
   * time. A moment missing a value of one is a gap across them all (`connectGaps` joins across it); the tooltip and the
   * table say the total too.
   */
  stacked?: boolean
  /** Horizontal lines: a limit, a target. */
  references?: LineReference[]
  /** Moments marked across the chart: a restart, a release. */
  markers?: LineMarker[]
  /** Zero kept on the axis (a balance, a result), or the axis fitted to the values (a price, a delay). */
  zero?: boolean
  height?: number
  /** The time zone the times are read in. */
  timeZone?: string
  /** A value in the tooltip and the table: as the interface's locale writes it by default, to a tenth ("1,234.5"). */
  formatValue?: (value: number) => string
  /** A tick of the value axis: compact in the interface's locale by default ("1.2k"). */
  formatTick?: (value: number) => string
  /**
   * The moment at the top of the tooltip and in the table: by default its day and time as the interface's locale writes
   * them, on its clock ("07 Oct 2026, 09:30"), its day alone on an axis of days or months.
   */
  formatTime?: (t: number) => string
  /** More to say of a moment, under its series' values in the tooltip and in the table: "That day +€12.40". */
  details?: (point: LinePoint, index: number) => ChartDetail[]
  /**
   * A missing value is passed over and the line drawn through it: series measured on days of their own (runs
   * compared over the days of each). A gap in the line otherwise.
   */
  connectGaps?: boolean
  showLegend?: boolean
  /** Lines drawn in when they first show (not where motion is reduced). */
  animated?: boolean
  /**
   * Its name for a screen reader, and its table's caption. By default, in the interface's language, "Line chart of Run
   * 41, Run 42" and "Chart data".
   */
  'aria-label'?: string
  className?: string
}

const toTime = (t: Moment): number => (typeof t === 'number' ? t : new Date(t).getTime())

const valueOf = (point: LinePoint, key: string): number | null => {
  const value = point[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** The line's points, split where a value is missing: a gap is not a line through nothing. */
function segments(points: (readonly [number, number] | null)[]): [number, number][][] {
  const out: [number, number][][] = []
  let current: [number, number][] = []
  for (const point of points) {
    if (point) current.push([point[0], point[1]])
    else if (current.length) {
      out.push(current)
      current = []
    }
  }
  if (current.length) out.push(current)
  return out
}

/**
 * A path of `monotonePath` drawn back from its end: the lower edge of a band of a stack, the very curve of the upper edge
 * of the band under it, so that no hair of the page shows between them.
 */
function backwards(d: string): string {
  const steps = (d.match(/[MC][^MC]*/g) ?? []).map((step) => step.slice(1).trim().split(/\s+/).map(Number))
  const end = (step: number[]) => step.slice(-2)
  const [x, y] = end(steps[steps.length - 1])
  let back = `L${x} ${y}`
  for (let index = steps.length - 1; index > 0; index--) {
    const [c1x, c1y, c2x, c2y] = steps[index]
    const [px, py] = end(steps[index - 1])
    back += `C${c2x} ${c2y} ${c1x} ${c1y} ${px} ${py}`
  }
  return back
}

/** The index of the point nearest a moment, in data sorted by time. */
function nearest(times: number[], t: number): number {
  let low = 0
  let high = times.length - 1
  while (low < high) {
    const middle = (low + high) >> 1
    if (times[middle] < t) low = middle + 1
    else high = middle
  }
  return low > 0 && t - times[low - 1] < times[low] - t ? low - 1 : low
}

/**
 * Values over time, up to four series compared, in the design's colours: a balance, runs side by side, a
 * delay against its limit; or stacked, the parts of a total. Its points are read by pointer or keyboard, and given
 * to screen readers as a table. For a value as it arrives, `LiveLineChart`; for categories, `BarChart`.
 */
export function LineChart({
  data,
  series,
  area = false,
  stacked = false,
  references = [],
  markers = [],
  zero = false,
  height = 240,
  timeZone = 'UTC',
  formatValue: givenFormatValue,
  formatTick: givenFormatTick,
  formatTime,
  details,
  connectGaps = false,
  showLegend = true,
  animated = true,
  'aria-label': name,
  className,
}: LineChartProps) {
  const reduce = useReducedMotionConfig()
  const draw = animated && !reduce
  const gradient = useId()
  // Its numbers, moments and words in the interface's locale and language, where the application gives none of its own.
  const chartFormat = useChartFormat()
  const formatValue = givenFormatValue ?? chartFormat.format
  const formatTick = givenFormatTick ?? chartFormat.tick
  const { locale, hourCycle } = useLocale()
  const words = useMessages().chart
  const [rootRef, width] = useElementWidth<HTMLDivElement>(640)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const [active, setActive] = useState<number | null>(null)
  useDismissOutside(
    wrapRef,
    active !== null,
    useCallback(() => setActive(null), []),
  )

  const colours = seriesColours(series.map((each) => each.color))
  const visible = series.map((each, index) => ({ ...each, color: colours[index] })).filter((each) => !hidden.includes(each.key))
  const times = data.map((point) => toTime(point.t))
  const n = data.length

  if (n === 0) return <p className="py-10 text-center text-sm text-muted-foreground">{words.noData}</p>
  // Said once, in development only: a band has no dashes.
  if (stacked && series.some((each) => each.dashed)) devWarn('line-chart-stacked-dashed')

  // In a stack, each series' upper edge at each moment, the sums of it and of those under it; none where a value is
  // missing, since the total is not known there.
  const sums = data.map((point) => {
    let sum = 0
    const edges: number[] = []
    for (const each of visible) {
      const value = valueOf(point, each.key)
      if (value === null) return null
      sum += value
      edges.push(sum)
    }
    return edges
  })
  const values = stacked
    ? sums.flatMap((edges) => edges ?? [])
    : visible.flatMap((each) => data.map((point) => valueOf(point, each.key))).filter((value): value is number => value !== null)
  const limits = references.map((reference) => reference.value)
  // A stack stands on zero.
  const domain = niceDomain(Math.min(...values, ...limits), Math.max(...values, ...limits), 4, zero || stacked)
  const tickText = domain.ticks.map(formatTick)

  const M = { top: 14, right: 12, bottom: 24, left: Math.ceil(Math.max(...tickText.map((text) => text.length)) * 6.4) + 12 }
  const iw = Math.max(10, width - M.left - M.right)
  const ih = height - M.top - M.bottom
  const tMin = times[0]
  const tMax = times[n - 1]
  const x = (t: number) => M.left + (tMax === tMin ? iw / 2 : ((t - tMin) / (tMax - tMin)) * iw)
  const y = (value: number) => M.top + ((domain.max - value) / (domain.max - domain.min)) * ih
  const base = y(domain.min <= 0 && domain.max >= 0 ? 0 : domain.min)
  const axis = timeTicks(tMin, tMax, Math.max(2, Math.floor(iw / 90)), timeZone)
  const daily = axis.unit === 'day' || axis.unit === 'month'
  // A moment as the design writes it elsewhere (formatDay, formatDateTime), in the locale and on its clock: "07 Oct
  // 2026, 09:30".
  const timeText =
    formatTime ??
    ((t: number) =>
      new Intl.DateTimeFormat(locale, {
        timeZone,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(daily ? {} : { hour: '2-digit', minute: '2-digit', hourCycle }),
      }).format(new Date(t)))

  const lines = visible.map((each, place) => {
    const points = data.map((point, index) => {
      const value = stacked ? (sums[index]?.[place] ?? null) : valueOf(point, each.key)
      return value === null ? null : ([x(times[index]), y(value)] as const)
    })
    // Drawn through a missing value, or split there.
    const parts = segments(connectGaps ? points.filter((point) => point !== null) : points)
    return { ...each, parts }
  })
  // Each band of a stack, part by part: its upper edge, then back along the upper edge of the band under it (the axis
  // under the first). The parts of every band are split at the same moments.
  const bands = stacked
    ? lines.map((line, place) =>
        line.parts.map((part, index) => {
          const under = place > 0 ? lines[place - 1].parts[index] : part.map(([px]) => [px, base] as [number, number])
          return `${monotonePath(part)}${backwards(monotonePath(under))}Z`
        }),
      )
    : []
  const detailsOf = (index: number) => details?.(data[index], index) ?? []

  const pick = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const t = tMin + ((event.clientX - box.left) / Math.max(1, box.width)) * (tMax - tMin)
    setActive(nearest(times, t))
  }
  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const page = Math.max(1, Math.round(n / 10))
    const move: Record<string, (at: number | null) => number | null> = {
      ArrowRight: (at) => Math.min(n - 1, (at ?? -1) + 1),
      ArrowLeft: (at) => Math.max(0, (at ?? n) - 1),
      PageUp: (at) => Math.min(n - 1, (at ?? -1) + page),
      PageDown: (at) => Math.max(0, (at ?? n) - page),
      Home: () => 0,
      End: () => n - 1,
      Escape: () => null,
    }
    const go = move[event.key]
    if (!go) return
    event.preventDefault()
    setActive(go)
  }
  const toggle = (index: number) => {
    const key = series[index].key
    setHidden((now) => (now.includes(key) ? now.filter((each) => each !== key) : visible.length > 1 ? [...now, key] : now))
  }

  const activeX = active === null ? 0 : x(times[active])
  // What is marked of a moment read: each value, or in a stack each band's upper edge (none where one is missing).
  const activeValues =
    active === null
      ? []
      : stacked
        ? (sums[active] ?? []).map((value, place) => ({ key: visible[place].key, color: visible[place].color, value }))
        : visible.flatMap((each) => {
            const value = valueOf(data[active], each.key)
            return value === null ? [] : [{ key: each.key, color: each.color, value }]
          })
  const activeTop = active === null ? 0 : Math.min(...activeValues.map((each) => y(each.value)), base)
  // The total of a moment, written; a dash where a value is missing.
  const totalText = (point: LinePoint, of: LineSeries[]) => {
    let sum = 0
    for (const each of of) {
      const value = valueOf(point, each.key)
      if (value === null) return '—'
      sum += value
    }
    return formatValue(sum)
  }
  // In a stack, the tooltip lists the series as they are drawn, the top one first.
  const listed = stacked ? [...visible].reverse() : visible

  return (
    // As wide as its container, never as what it drew (contain-inline-size, see useElementWidth).
    <div ref={rootRef} className={cn('w-full contain-inline-size', className)}>
      <div ref={wrapRef} className="relative" style={{ height }}>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={name ?? (stacked ? words.stackedChartName : words.lineChartName)(series.map((each) => each.label))}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          className="block touch-pan-y overflow-visible rounded-lg"
        >
          {area && lines.length === 1 && (
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={lines[0].color} stopOpacity={0.2} />
                <stop offset="100%" stopColor={lines[0].color} stopOpacity={0} />
              </linearGradient>
            </defs>
          )}

          {domain.ticks.map((tick, index) => (
            <g key={tick}>
              <line x1={M.left} x2={width - M.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? AXIS_COLOUR : GRID_COLOUR} />
              <text x={M.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-[11px] tabular-nums">
                {tickText[index]}
              </text>
            </g>
          ))}

          {axis.ticks.map((tick) => (
            <text key={tick} x={x(tick)} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[11px] tabular-nums">
              {formatTimeTick(tick, axis.unit, timeZone, locale, hourCycle)}
            </text>
          ))}

          {markers.map((marker) => {
            const at = x(toTime(marker.t))
            return (
              <g key={`${marker.label}-${toTime(marker.t)}`}>
                <line x1={at} x2={at} y1={M.top} y2={M.top + ih} stroke={AXIS_COLOUR} strokeDasharray="3 3" />
                <text x={at + 4} y={M.top + 2} dominantBaseline="hanging" className="fill-muted-foreground text-[11px]">
                  {marker.label}
                </text>
              </g>
            )
          })}

          {/* A band is the series' colour, faint, under its upper edge in full: the bands read apart, the edges too. */}
          {stacked &&
            lines.map((line, place) =>
              line.parts.map((part, index) => (
                <g key={`${line.key}-${index}`}>
                  <motion.path
                    d={bands[place][index]}
                    fill={line.color}
                    fillOpacity={0.3}
                    initial={draw ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={motionTransitions.easeSoft}
                  />
                  {part.length === 1 ? (
                    <circle cx={part[0][0]} cy={part[0][1]} r={2} fill={line.color} />
                  ) : (
                    <motion.path
                      d={monotonePath(part)}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={draw ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={motionTransitions.easeSoft}
                    />
                  )}
                </g>
              )),
            )}

          {!stacked &&
            lines.map((line) =>
              line.parts.map((part, index) => {
                const d = monotonePath(part)
                const fill =
                  area && lines.length === 1
                    ? `${d}L${part[part.length - 1][0].toFixed(2)} ${base.toFixed(2)}L${part[0][0].toFixed(2)} ${base.toFixed(2)}Z`
                    : null
                return (
                  <g key={`${line.key}-${index}`}>
                    {fill && (
                      <motion.path
                        d={fill}
                        fill={`url(#${gradient})`}
                        initial={draw ? { opacity: 0 } : false}
                        animate={{ opacity: 1 }}
                        transition={motionTransitions.easeSoft}
                      />
                    )}
                    {part.length === 1 ? (
                      <circle cx={part[0][0]} cy={part[0][1]} r={2} fill={line.color} />
                    ) : (
                      <motion.path
                        d={d}
                        fill="none"
                        stroke={line.color}
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={line.dashed ? '5 4' : undefined}
                        // A dashed line fades in: drawing it in would undo its dashes.
                        initial={draw ? (line.dashed ? { opacity: 0 } : { pathLength: 0 }) : false}
                        animate={line.dashed ? { opacity: 1 } : { pathLength: 1 }}
                        transition={motionTransitions.easeSoft}
                      />
                    )}
                  </g>
                )
              }),
            )}

          {references.map((reference) => (
            <g key={`${reference.value}-${reference.label ?? ''}`}>
              <line
                x1={M.left}
                x2={width - M.right}
                y1={y(reference.value)}
                y2={y(reference.value)}
                stroke={METER_COLOUR[reference.tone ?? 'neutral']}
                strokeDasharray="6 4"
                strokeWidth={1.25}
              />
              {reference.label && (
                <text x={width - M.right} y={y(reference.value) - 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
                  {reference.label}
                </text>
              )}
            </g>
          ))}

          {active !== null && (
            <g>
              <line x1={activeX} x2={activeX} y1={M.top} y2={M.top + ih} stroke={AXIS_COLOUR} />
              {activeValues.map((each) => (
                <circle key={each.key} cx={activeX} cy={y(each.value)} r={3.5} fill={each.color} className="stroke-surface" strokeWidth={1.5} />
              ))}
            </g>
          )}

          <rect
            x={M.left}
            y={M.top}
            width={iw}
            height={ih}
            fill="transparent"
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
          />
        </svg>

        <Tooltip pos={active === null ? null : { x: activeX, y: activeTop }} boundsWidth={width}>
          {active !== null && (
            <>
              <p className="mb-1.5 font-medium tabular-nums text-foreground">{timeText(times[active])}</p>
              <ul className="space-y-1">
                {listed.map((each) => {
                  const value = valueOf(data[active], each.key)
                  return (
                    <li key={each.key} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: each.color }} />
                        {each.label}
                      </span>
                      <span className="tabular-nums text-foreground">{value === null ? '—' : formatValue(value)}</span>
                    </li>
                  )
                })}
                {stacked && (
                  <li className="flex items-center justify-between gap-4 border-t border-border pt-1">
                    <span className="text-muted-foreground">{words.total}</span>
                    <span className="font-medium tabular-nums text-foreground">{totalText(data[active], visible)}</span>
                  </li>
                )}
              </ul>
              {detailsOf(active).length > 0 && (
                <ul className="mt-1.5 space-y-1 border-t border-border pt-1.5">
                  {detailsOf(active).map((detail) => (
                    <li key={detail.label} className="flex items-center justify-between gap-4">
                      <span className="text-muted-foreground">{detail.label}</span>
                      <span className="tabular-nums text-foreground">{detail.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Tooltip>
      </div>

      {showLegend && series.length > 1 && (
        <ChartLegend
          label={words.seriesLegend}
          className="mt-3"
          items={series.map((each, index) => ({
            label: each.label,
            color: colours[index],
            shape: stacked ? 'square' : each.dashed ? 'dashed' : 'line',
            shown: !hidden.includes(each.key),
          }))}
          onToggle={toggle}
        />
      )}

      {/* The table in a box of its own: a table is never narrower than its rows, and one made 1 px wide
          (sr-only) stood as wide as its text, beyond the page, which then scrolled sideways onto nothing. */}
      <div className="sr-only">
        <table>
          <caption>{name ?? words.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{words.timeColumn}</th>
              {series.map((each) => (
                <th key={each.key} scope="col">
                  {each.label}
                </th>
              ))}
              {stacked && <th scope="col">{words.total}</th>}
              {details && <th scope="col">{words.detailsColumn}</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((point, index) => (
              <tr key={times[index]}>
                <th scope="row">{timeText(times[index])}</th>
                {series.map((each) => {
                  const value = valueOf(point, each.key)
                  return <td key={each.key}>{value === null ? '—' : formatValue(value)}</td>
                })}
                {stacked && <td>{totalText(point, series)}</td>}
                {details && <td>{detailsText(detailsOf(index))}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
