// What a CandlestickChart is given, made what its library draws: in order, each moment once, the bars that cannot be
// drawn left out, and every moment shifted to the wall clock of the data's time zone, as the library's own
// documentation advises: it knows UTC alone. Nothing here touches the library: all of it is tested without a chart.
import type { StatusTone } from '../lib/tones.js'
import type { Candle, CandleGap, CandleLinePoint, CandleMarker } from './types.js'

type Moment = number | string | Date

/** A bar as the chart holds it. */
export interface Bar {
  /** Its moment, in milliseconds. */
  t: number
  /** Its place on the chart's axis: seconds of the wall clock of the data's time zone, as if it were UTC's. */
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number | null
  /** The bar as it was given: what `details` is told of. */
  given: Candle
}

/** A point of a series as the library takes it: a bar's prices, a line's value, or nothing (a gap). */
export type DrawnCandle = { time: number; open: number; high: number; low: number; close: number } | { time: number }
export type DrawnValue = { time: number; value: number; color?: string } | { time: number }

/** What the chart draws of its data. */
export interface Prepared {
  /** The bars, in order; the gaps left out. */
  bars: Bar[]
  /** The bars and the gaps, in order, as the library takes them. */
  points: DrawnCandle[]
  /** The moment (milliseconds) of each time drawn, a gap's as a bar's: what `onRead` is told. */
  moments: Map<number, number>
  /** How many bars were left out: a moment that is none, a price that is no number, a high under a low. */
  dropped: number
}

/** A marker as the library takes it, its colour aside. */
export interface PlacedMarker {
  id: string
  time: number
  position: 'aboveBar' | 'belowBar' | 'atPriceTop' | 'atPriceBottom'
  shape: 'circle' | 'arrowUp' | 'arrowDown'
  tone: StatusTone
  text: string
  price?: number
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** The milliseconds of a moment; NaN where it is none. */
export function msOf(t: Moment): number {
  return typeof t === 'number' ? t : new Date(t).getTime()
}

const formatters = new Map<string, Intl.DateTimeFormat>()
const offsets = new Map<string, number>()
/** An offset changes on a quarter of an hour at most: one reckoning serves the fifteen minutes. */
const OFFSET_STEP = 900

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone)
  if (!formatter) {
    // i18n-exempt: a date's parts read as numbers, never shown.
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
    formatters.set(timeZone, formatter)
  }
  return formatter
}

/** Seconds to add to a moment of UTC (in seconds) to read it as the wall clock of `timeZone`. */
export function zoneOffsetSeconds(seconds: number, timeZone: string): number {
  const step = Math.floor(seconds / OFFSET_STEP)
  const key = `${timeZone}|${step}`
  const known = offsets.get(key)
  if (known !== undefined) return known
  const instant = step * OFFSET_STEP
  const parts: Record<string, number> = {}
  for (const part of formatterFor(timeZone).formatToParts(new Date(instant * 1000))) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value)
  }
  const wallClock = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) / 1000
  const offset = wallClock - instant
  offsets.set(key, offset)
  return offset
}

/** A moment (milliseconds) as the chart must be given it to show the wall clock of `timeZone`: seconds. */
export function chartTime(ms: number, timeZone: string): number {
  const seconds = Math.floor(ms / 1000)
  return seconds + zoneOffsetSeconds(seconds, timeZone)
}

const isBar = (item: Candle | CandleGap): item is Candle => 'open' in item || 'high' in item || 'low' in item || 'close' in item

function barOf(item: Candle, t: number, time: number): Bar | null {
  const { open, high, low, close } = item
  if (!finite(open) || !finite(high) || !finite(low) || !finite(close)) return null
  if (high < Math.max(open, close, low) || low > Math.min(open, close)) return null
  const volume = finite(item.volume) && item.volume >= 0 ? item.volume : null
  return { t, time, open, high, low, close, volume, given: item }
}

/** A bar given alone (one that moves, `live`): as the chart holds it, or null where it cannot be drawn. */
export function barFrom(item: Candle, timeZone: string): Bar | null {
  const t = msOf(item.t)
  return Number.isFinite(t) ? barOf(item, t, chartTime(t, timeZone)) : null
}

/**
 * The bars and gaps, in order, each moment once (the last given of it), shifted to the time zone. A bar that cannot be
 * drawn is left out and counted. Where the clocks go back, an hour of wall-clock times comes twice: the library takes
 * each time after the one before, and the second hour is left out (it is no error).
 */
export function prepare(data: readonly (Candle | CandleGap)[], timeZone: string): Prepared {
  let dropped = 0
  const byMoment = new Map<number, Candle | CandleGap>()
  for (const item of data) {
    const t = msOf(item.t)
    if (!Number.isFinite(t)) {
      dropped += 1
      continue
    }
    byMoment.delete(t)
    byMoment.set(t, item)
  }
  const bars: Bar[] = []
  const points: DrawnCandle[] = []
  const moments = new Map<number, number>()
  let last = Number.NEGATIVE_INFINITY
  for (const [t, item] of [...byMoment].sort((a, b) => a[0] - b[0])) {
    const time = chartTime(t, timeZone)
    if (time <= last) continue
    if (!isBar(item)) {
      points.push({ time })
      moments.set(time, t)
      last = time
      continue
    }
    const bar = barOf(item, t, time)
    if (!bar) {
      dropped += 1
      continue
    }
    bars.push(bar)
    points.push({ time, open: bar.open, high: bar.high, low: bar.low, close: bar.close })
    moments.set(time, t)
    last = time
  }
  return { bars, points, moments, dropped }
}

/** A line's values, in order and shifted, as the library takes them; `null` a gap. */
export function lineOf(points: readonly CandleLinePoint[], timeZone: string): DrawnValue[] {
  const timed = points
    .map((point) => ({ t: msOf(point.t), value: point.value }))
    .filter((point) => Number.isFinite(point.t))
    .sort((a, b) => a.t - b.t)
  const drawn: DrawnValue[] = []
  let last = Number.NEGATIVE_INFINITY
  for (const point of timed) {
    const time = chartTime(point.t, timeZone)
    if (time <= last) continue
    drawn.push(finite(point.value) ? { time, value: point.value } : { time })
    last = time
  }
  return drawn
}

/** A trend's points, each in the colour of its direction since the value before: rising, or falling. */
export function trendOf(points: readonly DrawnValue[], rising: string, falling: string): DrawnValue[] {
  let before: number | null = null
  return points.map((point) => {
    if (!('value' in point)) return point
    const colour = before === null || point.value >= before ? rising : falling
    before = point.value
    return { ...point, color: colour }
  })
}

/** The index of the last of `times` (in order) at or before `time`; -1 where all come after it. */
export function atOrBefore(times: readonly number[], time: number): number {
  let low = 0
  let high = times.length - 1
  let found = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (times[middle] <= time) {
      found = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return found
}

/** The length of a bar: the shortest step between two, in the chart's seconds; none for a single bar. */
export function stepOf(times: readonly number[]): number {
  let step = Number.POSITIVE_INFINITY
  for (let index = 1; index < times.length; index += 1) step = Math.min(step, times[index] - times[index - 1])
  return step
}

/**
 * The markers on the bars they fall in, in order: a moment before the first bar, or after a bar by its length or more
 * (in a pause, past the last), marks none.
 */
export function placeMarkers(markers: readonly CandleMarker[], times: readonly number[], timeZone: string): PlacedMarker[] {
  if (times.length === 0) return []
  const step = stepOf(times)
  const placed: PlacedMarker[] = []
  markers.forEach((marker, index) => {
    const t = msOf(marker.t)
    if (!Number.isFinite(t)) return
    const time = chartTime(t, timeZone)
    const at = atOrBefore(times, time)
    if (at < 0 || time - times[at] >= step) return
    const above = (marker.position ?? 'above') === 'above'
    const price = finite(marker.price) ? marker.price : undefined
    placed.push({
      id: String(index),
      time: times[at],
      position: price === undefined ? (above ? 'aboveBar' : 'belowBar') : above ? 'atPriceTop' : 'atPriceBottom',
      shape: marker.shape ?? 'circle',
      tone: marker.tone ?? 'neutral',
      text: marker.label ?? '',
      ...(price === undefined ? {} : { price }),
    })
  })
  return placed.sort((a, b) => a.time - b.time)
}

const MIN_DECIMALS = 2
const MAX_DECIMALS = 5

/** Decimals the prices are given with, read from the first bars: from 2 to 5 (a price under one has three, say). */
export function decimalsOf(bars: readonly Bar[]): number {
  let decimals = MIN_DECIMALS
  for (const bar of bars.slice(0, 200)) {
    for (const value of [bar.open, bar.high, bar.low, bar.close]) {
      const text = String(value)
      const point = text.indexOf('.')
      if (point !== -1 && !text.includes('e')) decimals = Math.max(decimals, text.length - point - 1)
    }
    if (decimals >= MAX_DECIMALS) return MAX_DECIMALS
  }
  return decimals
}
