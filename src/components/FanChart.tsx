import { motion, useReducedMotionConfig } from 'framer-motion'
import { memo, useCallback, useContext, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import { MUTED_COLOUR, seriesColours } from '../lib/chart-colours.js'
import { detailsText } from '../lib/chart-details.js'
import type { ChartDetail } from '../lib/chart-details.js'
import { curveOf, lineOf, pointsOf, scaleOver, tenths } from '../lib/chart-frame.js'
import type { ChartFrame, Plot, Stroke } from '../lib/chart-frame.js'
import { useChartGlide } from '../lib/chart-glide.js'
import { ChartGroupContext, nearestOf, useReadPlace } from '../lib/chart-group.js'
import { usePlayed } from '../lib/chart-played.js'
import { Tooltip, useChartFormat, useDismissOutside, useElementWidth } from '../lib/chart-primitives.js'
import { niceDomain, niceStep } from '../lib/chart-scale.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { useRoomyHeight } from '../lib/room-to-spare.js'
import { cn } from '../lib/utils.js'
import { InPlot, Limits, Markers, PlaceAxis, PlayedMoment, PlayedPlot, ReadMoment, ValueAxis } from './chart-parts.js'
import { ChartLegend } from './ChartLegend.js'
import { useMessages } from './locale-context.js'
import type { MeterTone } from './meter-tones.js'

/** A place on the x axis (`x`: a count, a distance, a step) and each key's value there; `null` is nothing there. */
export type FanPoint = { x: number } & Record<string, number | null>

export interface FanBand {
  /** The keys of the band's lower and upper edges. */
  lower: string
  upper: string
  label: string
  /** Its colour; the muted one of the charts otherwise. Bands drawn one over the other deepen it. */
  color?: string
}

export interface FanLine {
  key: string
  label: string
  /** A colour of its own; the design's otherwise (one line in the series colour, more in the compare colours). */
  color?: string
  /** Drawn dashed: what was expected, a median. */
  dashed?: boolean
}

export interface FanReference {
  value: number
  label?: string
  tone?: MeterTone
}

export interface FanMarker {
  x: number
  label: string
}

export interface FanChartProps {
  /** Sorted by `x`. */
  data: FanPoint[]
  /** The ranges expected, widest first: each a filled band between two keys. */
  bands: FanBand[]
  /** Lines over the bands: what was expected (dashed), what happened. */
  lines: FanLine[]
  /** Horizontal lines: a limit, zero. */
  references?: FanReference[]
  /** Places marked across the chart: when something changed. */
  markers?: FanMarker[]
  /** Zero kept on the value axis, or the axis fitted to the values. */
  zero?: boolean
  height?: number
  /** A value in the tooltip and the table: as the interface's locale writes it by default, to a tenth ("1,234.5"). */
  formatValue?: (value: number) => string
  /** A tick of the value axis: compact in the interface's locale by default ("1.2k"). */
  formatTick?: (value: number) => string
  /** A place on the x axis in words: "Trade 12"; its number as the interface's locale writes it by default. */
  formatX?: (x: number) => string
  /** A place on the x axis on its ticks: "12"; `formatX` otherwise. */
  formatXTick?: (x: number) => string
  /**
   * What the x axis counts, under it: "Trades"; the head of the table's first column too ("Place", in the interface's
   * language, otherwise).
   */
  xLabel?: string
  /** More to say of a place, in the tooltip and the table. */
  details?: (point: FanPoint, index: number) => ChartDetail[]
  showLegend?: boolean
  /**
   * Lines drawn in when they first show, then gliding to new data with their bands and axes (not where motion is
   * reduced). Another chart's data, more than half of its places not there before, is drawn at once.
   */
  animated?: boolean
  /**
   * Its name for a screen reader, and its table's caption. By default, in the interface's language, "Fan chart of
   * Expected, Actual" and "Chart data".
   */
  'aria-label'?: string
  className?: string
}

const valueOf = (point: FanPoint, key: string): number | null => {
  const value = point[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** The points of a line (a place, a value), split where a value is missing. */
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

/** The edges of a band, over the places that have them both. */
function edgesOf(data: FanPoint[], band: FanBand): { lower: [number, number][][]; upper: [number, number][][] } {
  const both = data.map((point) => valueOf(point, band.lower) !== null && valueOf(point, band.upper) !== null)
  const edge = (key: string) => segments(data.map((point, index) => (both[index] ? ([point.x, valueOf(point, key) as number] as const) : null)))
  return { lower: edge(band.lower), upper: edge(band.upper) }
}

/** What a band's edges are named in the drawing, apart from the lines. */
const edgeName = (band: FanBand, edge: 'lower' | 'upper') => `${edge}-edge:${band.label}`

/** A part of a band: the upper edge forward, the lower one back. */
function outline(upper: Stroke[], lower: Stroke[], plot: Plot, gliding = false): string {
  const length = gliding ? tenths : (value: number) => value.toFixed(2)
  const written = (stroke: Stroke) => pointsOf(stroke, plot).map(([x, y]) => `${length(x)} ${length(y)}`)
  return upper.map((edge, index) => `M${written(edge).join('L')}L${written(lower[index]).reverse().join('L')}Z`).join('')
}

/** Ticks inside a range of x, at a nice step: none beyond the data. */
function xTicks(min: number, max: number, count: number): number[] {
  if (max === min) return [min]
  const step = niceStep((max - min) / count)
  const ticks: number[] = []
  for (let tick = Math.ceil(min / step) * step; tick <= max + step / 1e6; tick += step) ticks.push(Number(tick.toFixed(10)))
  return ticks
}

/** A band's two edges at a place, written; a dash where one is missing. */
function bandText(point: FanPoint, band: FanBand, formatValue: (value: number) => string, range: (of: { low: string; high: string }) => string): string {
  const low = valueOf(point, band.lower)
  const high = valueOf(point, band.upper)
  return low === null || high === null ? '—' : range({ low: formatValue(low), high: formatValue(high) })
}

interface RowsProps extends Pick<FanChartProps, 'data' | 'lines' | 'bands' | 'details'> {
  formatX: (x: number) => string
  formatValue: (value: number) => string
}

/** The rows a screen reader reads, written when what they say changes, never at each place read (see LineChart). */
const Rows = memo(function Rows({ data, lines, bands, details, formatX, formatValue }: RowsProps) {
  const words = useMessages().chart
  return data.map((point, index) => (
    <tr key={point.x}>
      <th scope="row">{formatX(point.x)}</th>
      {lines.map((line) => {
        const value = valueOf(point, line.key)
        return <td key={line.key}>{value === null ? '—' : formatValue(value)}</td>
      })}
      {bands.map((band) => (
        <td key={band.label}>{bandText(point, band, formatValue, words.bandRange)}</td>
      ))}
      {details && <td>{detailsText(details(point, index) ?? [])}</td>}
    </tr>
  ))
})

/**
 * What was expected as ranges that widen, and what happened over them: the bands of a forecast or of a
 * simulation (where 90 % and 50 % of its paths went), its median dashed, the actual line drawn as far as it
 * goes. The x axis is a count or a measure, not a time (for values over time, `LineChart`). Its places are read
 * by pointer or keyboard, and given to screen readers as a table.
 */
export function FanChart({
  data,
  bands,
  lines,
  references = [],
  markers = [],
  zero = false,
  height: ownHeight = 260,
  formatValue: givenFormatValue,
  formatTick: givenFormatTick,
  formatX: givenFormatX,
  formatXTick,
  xLabel,
  details,
  showLegend = true,
  animated = true,
  'aria-label': name,
  className,
}: FanChartProps) {
  const reduce = useReducedMotionConfig()
  const draw = animated && !reduce
  const height = useRoomyHeight(ownHeight)
  // Its numbers and words in the interface's locale and language, where the application gives none of its own.
  const chartFormat = useChartFormat()
  const formatValue = givenFormatValue ?? chartFormat.format
  const formatTick = givenFormatTick ?? chartFormat.tick
  const formatX = givenFormatX ?? chartFormat.format
  const words = useMessages().chart
  const [rootRef, width] = useElementWidth<HTMLDivElement>(640)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const n = data.length
  const places = data.map((point) => point.x)
  const [active, setActive] = useReadPlace(places)
  const group = useContext(ChartGroupContext)
  useDismissOutside(
    group?.box ?? wrapRef,
    active !== null,
    useCallback(() => setActive(null), [setActive]),
  )

  const lineColours = seriesColours(lines.map((line) => line.color))
  const shownLines = lines.map((line, index) => ({ ...line, color: lineColours[index] })).filter((line) => !hidden.includes(line.key))
  const shownBands = bands.map((band) => ({ ...band, color: band.color ?? MUTED_COLOUR })).filter((band) => !hidden.includes(band.label))

  const keys = [...shownLines.map((line) => line.key), ...shownBands.flatMap((band) => [band.lower, band.upper])]
  const values = keys.flatMap((key) => data.map((point) => valueOf(point, key))).filter((value): value is number => value !== null)
  const limits = references.map((reference) => reference.value)
  const domain = niceDomain(Math.min(...values, ...limits), Math.max(...values, ...limits), 4, zero)
  const tickText = domain.ticks.map(formatTick)
  const xTickText = formatXTick ?? formatX

  const M = {
    top: 14,
    right: 12,
    bottom: xLabel ? 40 : 24,
    left: Math.ceil(Math.max(...tickText.map((text) => text.length)) * 6.4) + 12,
  }
  const iw = Math.max(10, width - M.left - M.right)
  const ih = height - M.top - M.bottom
  const [xMin, xMax] = n === 0 ? [0, 0] : [places[0], places[n - 1]]

  // What is drawn: its places, its scale, its lines and the edges of its bands, a part for each piece their gaps leave.
  const [scaleX, scaleY] = [scaleOver(xMin, xMax), scaleOver(domain.max, domain.min)]
  const drawnLines = shownLines.map((line) => ({
    ...line,
    parts: segments(
      data.map((point) => {
        const value = valueOf(point, line.key)
        return value === null ? null : ([point.x, value] as const)
      }),
    ),
  }))
  const edges = shownBands.flatMap((band) => {
    const { lower, upper } = edgesOf(data, band)
    return [[edgeName(band, 'lower'), lower] as const, [edgeName(band, 'upper'), upper] as const]
  })
  const drawing: ChartFrame = {
    moments: places,
    left: M.left,
    x: scaleX,
    y: scaleY,
    base: 1,
    lines: Object.fromEntries([
      ...drawnLines.map((line) => [line.key, lineOf(line.parts, scaleX, scaleY)] as const),
      ...edges.map(([edge, parts]) => [edge, lineOf(parts, scaleX, scaleY)] as const),
    ]),
    straight: new Set(edges.map(([edge]) => edge)),
  }
  // New data glides in: everything drawn below stands where *at*, the drawing on its way, has it.
  const chart = useChartGlide(drawing, { width, height: ih, top: M.top, right: M.right }, { empty: n === 0, still: !draw })
  const played = usePlayed(
    chart,
    shownLines.map((line) => line.key),
    places,
  )

  if (n === 0) return <p className="py-10 text-center text-sm text-muted-foreground">{words.noData}</p>

  const axis = xTicks(xMin, xMax, Math.max(2, Math.floor(iw / 80)))
  const detailsOf = (index: number) => details?.(data[index], index) ?? []

  const pick = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const at = xMin + ((event.clientX - box.left) / Math.max(1, box.width)) * (xMax - xMin)
    setActive(nearestOf(places, at))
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
    // Nothing read: Escape is left to what is around the chart (a dialog, a panel made large).
    if (!go || (event.key === 'Escape' && active === null)) return
    event.preventDefault()
    setActive(go)
  }
  const legendItems = [
    ...lines.map((line, index) => ({ id: line.key, label: line.label, color: lineColours[index], shape: line.dashed ? ('dashed' as const) : ('line' as const) })),
    ...bands.map((band) => ({ id: band.label, label: band.label, color: band.color ?? MUTED_COLOUR, shape: 'square' as const })),
  ]
  const toggle = (index: number) => {
    const id = legendItems[index].id
    setHidden((now) => (now.includes(id) ? now.filter((each) => each !== id) : legendItems.length - now.length > 1 ? [...now, id] : now))
  }

  const activeValues =
    active === null
      ? []
      : keys.map((key) => valueOf(data[active], key)).filter((value): value is number => value !== null)
  const activeTop = activeValues.length ? Math.min(...activeValues.map((value) => chart.y(value))) : M.top

  return (
    // As wide as its container, never as what it drew (contain-inline-size, see useElementWidth).
    <div ref={rootRef} className={cn('w-full contain-inline-size', className)}>
      <div ref={wrapRef} className="relative" style={{ height }}>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={name ?? words.fanChartName(lines.map((line) => line.label))}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          className="block touch-pan-y overflow-visible rounded-lg"
        >
          <ValueAxis chart={chart} ticks={domain.ticks} texts={tickText} />
          <PlaceAxis chart={chart} ticks={axis} y={M.top + ih + 16} say={xTickText} />
          {xLabel && (
            <text x={M.left + iw / 2} y={height - 4} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {xLabel}
            </text>
          )}

          <PlayedPlot chart={chart} played={played}>
            <InPlot chart={chart}>
              {shownBands.map((band) =>
                drawing.lines[edgeName(band, 'upper')].map((_, index) => (
                  <motion.path
                    key={`${band.label}-${index}`}
                    data-band={band.label}
                    {...chart.drawn(`band:${band.label}:${index}`, (at) => ({
                      d: outline(at.lines[edgeName(band, 'upper')][index], at.lines[edgeName(band, 'lower')][index], chart.plotOf(at), at.gliding),
                    }))}
                    fill={band.color}
                    fillOpacity={0.18}
                    stroke="none"
                    initial={draw ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={motionTransitions.easeSoft}
                  />
                )),
              )}
            </InPlot>

            <Markers chart={chart} markers={markers.map((marker) => ({ at: marker.x, label: marker.label }))} />

            <InPlot chart={chart}>
              {drawnLines.map((line) =>
                line.parts.map((part, index) =>
                  part.length === 1 ? (
                    <circle key={`${line.key}-${index}`} {...chart.drawn(`point:${line.key}:${index}`, (at) => chart.point(line.key, ...part[0], at))} r={2.5} fill={line.color} />
                  ) : (
                    <motion.path
                      key={`${line.key}-${index}`}
                      data-line={line.key}
                      {...chart.drawn(`line:${line.key}:${index}`, (at) => ({ d: curveOf(at.lines[line.key][index], at, chart.plotOf(at)) }))}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={line.dashed ? 1.5 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={line.dashed ? '5 4' : undefined}
                      // A dashed line fades in: drawing it in would undo its dashes.
                      initial={draw ? (line.dashed ? { opacity: 0 } : { pathLength: 0 }) : false}
                      animate={line.dashed ? { opacity: 1 } : { pathLength: 1 }}
                      transition={motionTransitions.easeSoft}
                    />
                  ),
                ),
              )}
            </InPlot>
          </PlayedPlot>

          <Limits chart={chart} limits={references} />
          <PlayedMoment chart={chart} played={played} lines={shownLines} />
          <ReadMoment
            chart={chart}
            moment={active === null ? null : places[active]}
            points={shownLines.flatMap((line) => {
              const value = active === null ? null : valueOf(data[active], line.key)
              return value === null ? [] : [{ key: line.key, color: line.color, value }]
            })}
          />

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

        <Tooltip pos={active === null ? null : { x: chart.x(places[active]), y: activeTop }} boundsWidth={width}>
          {active !== null && (
            <>
              <p className="mb-1.5 font-medium tabular-nums text-foreground">{formatX(places[active])}</p>
              <ul className="space-y-1">
                {shownLines.map((line) => {
                  const value = valueOf(data[active], line.key)
                  return (
                    <li key={line.key} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: line.color }} />
                        {line.label}
                      </span>
                      <span className="tabular-nums text-foreground">{value === null ? '—' : formatValue(value)}</span>
                    </li>
                  )
                })}
                {shownBands.map((band) => (
                  <li key={band.label} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span aria-hidden className="inline-block size-2 rounded-[3px] opacity-60" style={{ background: band.color }} />
                      {band.label}
                    </span>
                    <span className="tabular-nums text-foreground">{bandText(data[active], band, formatValue, words.bandRange)}</span>
                  </li>
                ))}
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

      {showLegend && legendItems.length > 1 && (
        <ChartLegend
          label={words.seriesLegend}
          className="mt-3"
          items={legendItems.map((item) => ({ label: item.label, color: item.color, shape: item.shape, shown: !hidden.includes(item.id) }))}
          onToggle={toggle}
        />
      )}

      {/* The table in a box of its own: a table is never narrower than its rows (see LineChart). */}
      <div className="sr-only">
        <table>
          <caption>{name ?? words.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{xLabel ?? words.placeColumn}</th>
              {lines.map((line) => (
                <th key={line.key} scope="col">
                  {line.label}
                </th>
              ))}
              {bands.map((band) => (
                <th key={band.label} scope="col">
                  {band.label}
                </th>
              ))}
              {details && <th scope="col">{words.detailsColumn}</th>}
            </tr>
          </thead>
          <tbody>
            <Rows data={data} lines={lines} bands={bands} details={details} formatX={formatX} formatValue={formatValue} />
          </tbody>
        </table>
      </div>
    </div>
  )
}
