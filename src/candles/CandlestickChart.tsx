import {
  CandlestickSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
} from 'lightweight-charts'
import type {
  AutoscaleInfo,
  IChartApi,
  ISeriesApi,
  ISeriesMarkersPluginApi,
  ITimeScaleApi,
  Logical,
  MouseEventParams,
  SeriesMarker,
  Time,
  TickMarkType,
  UTCTimestamp,
} from 'lightweight-charts'
import { useReducedMotionConfig } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { memo, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { KeyboardEvent, RefObject } from 'react'

import { useFormat, useLocale, useMessages } from '../components/locale-context.js'
import { EmptyText } from '../components/messages.js'
import { SegmentedControl } from '../components/SegmentedControl.js'
import { Skeleton } from '../components/ui/skeleton.js'
import { announce } from '../lib/announce.js'
import { readChartColours, useChartColours, withAlpha } from '../lib/chart-canvas.js'
import type { ChartColours } from '../lib/chart-canvas.js'
import { COMPARE_COLOURS, MUTED_COLOUR, SERIES_COLOUR } from '../lib/chart-colours.js'
import { detailsText } from '../lib/chart-details.js'
import type { ChartDetail } from '../lib/chart-details.js'
import { ChartGroupContext } from '../lib/chart-group.js'
import { TO_COME } from '../lib/chart-played.js'
import { useChartFormat } from '../lib/chart-primitives.js'
import { useControllableState } from '../lib/controllable.js'
import { devWarn } from '../lib/dev.js'
import { toneOf } from '../lib/format.js'
import { play } from '../lib/glide.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { usePlayedMoment } from '../lib/played.js'
import { TONE_TEXT } from '../lib/recipes.js'
import { useRoomyHeight } from '../lib/room-to-spare.js'
import type { StatusTone } from '../lib/tones.js'
import { cn } from '../lib/utils.js'
import { atOrBefore, chartTime, decimalsOf, drawnBars, extremesOf, heldBy, lineOf, msOf, placeAmong, placeMarkers, placeOnBars, prepare, sampleOf, stepOf, trendOf } from './bars.js'
import type { Bar, DrawnBars, DrawnCandle, DrawnValue, PlacedMarker } from './bars.js'
import { glidingView, spanIn, timesOf } from './glide-view.js'
import type { ScaleName, View } from './glide-view.js'
import { groundOf, onGround } from './picture.js'
import type { Candle, CandleGap, CandleLine, CandleLive, CandleMarker, CandlePane, CandlePicture, CandleRange } from './types.js'

type Moment = number | string | Date

/** The props of `CandlestickChart`; `B` is the application's own bar, a `Candle` that may carry more for `details`. */
export interface CandlestickChartProps<B extends Candle = Candle> {
  /** The bars, and the moments with none (`{ t }`), in any order: sorted, a moment given twice kept once (the last). */
  data: (B | CandleGap)[]
  /** The time zone of the moments (the market's): its wall clock on the axis, in the readout and the table. UTC by default. */
  timeZone?: string
  /** Decimals the prices are written with: as many as the bars have, from 2 to 5, by default. */
  decimals?: number
  /** A price, in the readout, the table and on its scale: in the interface's locale, to `decimals`, by default. */
  formatPrice?: (value: number) => string
  /** The bars' volume along the bottom of the prices, where they have one. On by default. */
  showVolume?: boolean
  /** What the volume stands for, in the readout and the table: "Volume" in the interface's language by default. */
  volumeLabel?: string
  /** Bars marked: a trade, an alert. */
  markers?: CandleMarker[]
  /** Lines over the prices, on their scale: what was measured on them. */
  lines?: CandleLine[]
  /** A line under the prices, in a panel of its own: an index under what follows it. */
  pane?: CandlePane
  /** The last bars as they move, drawn as they come without the page being drawn again. */
  live?: CandleLive<B> | null
  /** The periods it shows, as choices above it ("1D", "1W", "All"): each the end of the data, or all of it. */
  ranges?: CandleRange[]
  /** The period shown (a range's `value`), held by the caller. */
  range?: string
  /** The period shown first; the last of `ranges` by default. */
  defaultRange?: string
  /** Told of the period chosen. */
  onRangeChange?: (range: string) => void
  /**
   * Changes when another view is shown (another instrument, another day): the whole period, or the range chosen, comes
   * back into view. The same view refreshed keeps its zoom.
   */
  view?: string
  /** Moments to bring into view in place of the whole period: one trade of a day. */
  focus?: { from: Moment; to: Moment } | null
  /** Given, while the chart is on screen, what draws its picture: a canvas of what it shows, its markers included. */
  pictureRef?: RefObject<CandlePicture | null>
  /** Told of the moment read (under the pointer, or reached by the keys), in milliseconds; `null` once none is. */
  onRead?: (t: number | null) => void
  /** More to say of a bar, as it was given, in the readout and the table: "Spread 0.02". */
  details?: (bar: B) => ChartDetail[]
  /** The height of its plot, in pixels; 320 by default. */
  height?: number
  /** The bars are on their way: a skeleton of candles in their place. */
  loading?: boolean
  /**
   * It glides where it is sent (`focus`, a period, a key), its prices' scale with it, and a bar that comes pushes the others
   * along (not where motion is reduced). Other bars are drawn at once.
   */
  animated?: boolean
  /** Its name for a screen reader, and its table's caption: "Candlestick chart" in the interface's language by default. */
  'aria-label'?: string
  /** The classes of its outermost element. */
  className?: string
}

/** The design's colours, as the library takes them. */
interface Palette {
  text: string
  grid: string
  axis: string
  up: string
  down: string
  series: string
  muted: string
  compare: readonly string[]
  tones: Record<StatusTone, string>
}

function paletteOf(colours: ChartColours): Palette {
  return {
    text: colours.text,
    grid: colours.grid,
    axis: colours.axis,
    up: colours.positive,
    down: colours.negative,
    series: colours.series,
    muted: colours.muted,
    compare: colours.compare,
    // A marker is mostly its words: the tones made for text, not those for filled marks.
    tones: {
      neutral: colours.tones.neutral,
      info: colours.tones.info,
      success: colours.tones.positive,
      warning: colours.tones.warning,
      danger: colours.tones.negative,
    },
  }
}

/** Up is hollow and down is filled: the way a bar went does not rest on its colour alone. */
function candleColours(palette: Palette) {
  return {
    upColor: withAlpha(palette.up, 0.25),
    borderUpColor: palette.up,
    wickUpColor: palette.up,
    downColor: palette.down,
    borderDownColor: palette.down,
    wickDownColor: palette.down,
  }
}

type LineKind = NonNullable<CandleLine['kind']>

/** How a line over the prices is drawn: its place among them told by more than its colour. */
function lineOptions(kind: LineKind, place: number, palette: Palette) {
  const common = { priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }
  if (kind === 'trend') return { ...common, color: palette.muted, lineWidth: 2 as const }
  if (kind === 'level') return { ...common, color: palette.series, lineWidth: 2 as const }
  if (kind === 'band') return { ...common, color: withAlpha(palette.series, 0.6), lineWidth: 1 as const, lineStyle: LineStyle.Dashed }
  return { ...common, color: palette.compare[place] ?? palette.muted, lineWidth: 2 as const }
}

/** A line's swatch in the readout: what it is drawn in, as the stylesheet names it. */
function swatchOf(kind: LineKind, place: number): string {
  if (kind === 'level' || kind === 'band') return SERIES_COLOUR
  if (kind === 'trend') return MUTED_COLOUR
  return COMPARE_COLOURS[place] ?? MUTED_COLOUR
}

/** The library brands its times; ours are plain seconds, already on the wall clock of the data's time zone. */
function timed<T extends { time: number }>(points: readonly T[]): (Omit<T, 'time'> & { time: UTCTimestamp })[] {
  return points as unknown as (Omit<T, 'time'> & { time: UTCTimestamp })[]
}

function seriesMarkers(markers: readonly PlacedMarker[], tones: Record<StatusTone, string>): SeriesMarker<Time>[] {
  return markers.map(({ tone, ...marker }) => ({ ...marker, time: marker.time as UTCTimestamp, color: tones[tone] })) as SeriesMarker<Time>[]
}

/** A point given to `update`: one before the last drawn is refused by the library, and left to the next data. */
function updated(series: ISeriesApi<'Candlestick'> | ISeriesApi<'Histogram'> | null, point: DrawnCandle | DrawnValue) {
  if (!series) return
  try {
    series.update(point as never)
  } catch {
    // The bars given next put it right.
  }
}

// How much taller the prices are than the line under them.
const MAIN_PANE_SHARE = 3
const PANE = 1
// The volume takes the bottom fifth of the prices' panel, on a scale of its own; the prices keep above it, a candle
// never drawn over a bar of the volume. Without it, the prices take the whole panel but a margin.
const VOLUME_SCALE = 'volume'
const VOLUME_TOP_MARGIN = 0.8
const PRICE_MARGINS = { top: 0.1, bottom: 0.1 }
const PRICE_MARGINS_OVER_VOLUME = { top: 0.1, bottom: 0.25 }
// The rows the table gives a screen reader at most: the last of those in view. The keys reach every bar.
const TABLE_ROWS = 100
// A key's zoom: a fifth fewer bars in view, or a quarter more. Never fewer than this many.
const ZOOM_IN = 0.8
const ZOOM_OUT = 1.25
const FEWEST_BARS = 5
// The bars left free after the last one.
const AFTER_LAST = 2
// Bars that come together push the others along; more of them are another stretch of time, drawn at once.
const MOST_PUSHED = 10
// The table follows what is in view once a move of it has settled.
const SETTLE_MS = 200
// The library's notice (its NOTICE file): its licence asks for it on the page that shows the chart, with a link to
// TradingView, which the logo on the chart is.
// i18n-exempt: a notice, given as its owner words it.
const NOTICE = 'TradingView Lightweight Charts™ Copyright (c) 2025 TradingView, Inc. https://www.tradingview.com/'

/** The time of a chart, as a moment of UTC: the wall clock of the data's time zone, already shifted. */
const dateOf = (time: number) => new Date(time * 1000)

/**
 * Prices over time, a candle a bar: its open, its high, its low and its close; what traded under it, trades marked,
 * lines over it and a line under it, the last bars as they move. Read under the pointer or by the keys, a bar's figures
 * stand above it. Drawn by Lightweight Charts (`ioiti-ui/candles`), in the design's colours of the look shown.
 */
export function CandlestickChart<B extends Candle = Candle>({
  data,
  timeZone = 'UTC',
  decimals: givenDecimals,
  formatPrice: givenFormatPrice,
  showVolume = true,
  volumeLabel,
  markers,
  lines,
  pane,
  live,
  ranges,
  range: givenRange,
  defaultRange,
  onRangeChange,
  view,
  focus,
  pictureRef,
  onRead,
  details,
  height: ownHeight = 320,
  loading = false,
  animated = true,
  'aria-label': ariaLabel,
  className,
}: CandlestickChartProps<B>) {
  const words = useMessages().candles
  const { locale, hourCycle } = useLocale()
  const { formatNumber, formatPercent } = useFormat()
  const { tick } = useChartFormat()
  const name = ariaLabel ?? words.chartName
  const hintId = useId()
  const reduce = useReducedMotionConfig()
  const height = useRoomyHeight(ownHeight)

  // The design's colours as the page has them, given again when its look changes: applied where the chart stands.
  const colours = useChartColours()
  const palette = useMemo(() => paletteOf(colours), [colours])

  const { bars, points, moments, dropped } = useMemo(() => prepare(data, timeZone), [data, timeZone])
  useEffect(() => {
    if (dropped > 0) devWarn('candlestick-dropped-bars')
  }, [dropped])
  const decimals = useMemo(() => givenDecimals ?? decimalsOf(bars), [givenDecimals, bars])
  const formatPrice = useCallback((value: number) => givenFormatPrice?.(value) ?? formatNumber(value, decimals), [givenFormatPrice, formatNumber, decimals])
  // The bars as they are drawn, those that move (`live`) among them: made again with the data, as its series are given it.
  const since = points.at(-1)?.time ?? Number.NEGATIVE_INFINITY
  const drawn = useMemo(
    () => drawnBars(bars, since, timeZone, live?.current()),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- another channel moves the bars drawn (below): it does not make them again
    [bars, since, timeZone],
  )
  const step = useMemo(() => stepOf(bars.map((bar) => bar.time)), [bars])
  // The seconds are shown where a bar begins within a minute (bars of ten seconds, of ninety, range bars); a day or
  // longer, its date alone.
  const withSeconds = useMemo(
    () => bars.some(({ time, period }) => time % 60 !== 0 || (period !== null && (period.from % 60 !== 0 || period.to % 60 !== 0))),
    [bars],
  )
  const daily = Number.isFinite(step) && step >= 86_400
  const volumePoints = useMemo(
    () => (showVolume && bars.some((bar) => bar.volume !== null) ? bars.map((bar) => (bar.volume === null ? { time: bar.time } : { time: bar.time, value: bar.volume })) : null),
    [showVolume, bars],
  )
  const drawnLines = useMemo(() => {
    let compared = 0
    return (lines ?? []).map((line) => {
      const kind = line.kind ?? 'compare'
      const place = kind === 'compare' ? compared++ : 0
      const drawn = lineOf(line.points, timeZone)
      return { line, kind, place, drawn, values: new Map(drawn.flatMap((point) => ('value' in point ? [[point.time, point.value] as const] : []))) }
    })
  }, [lines, timeZone])
  const drawnPane = useMemo(() => {
    if (!pane) return null
    const drawn = lineOf(pane.points, timeZone)
    return { drawn, values: new Map(drawn.flatMap((point) => ('value' in point ? [[point.time, point.value] as const] : []))) }
  }, [pane, timeZone])
  const paneDecimals = pane?.decimals ?? 2
  const placedMarkers = useMemo(() => placeMarkers(markers ?? [], placeOnBars(bars), timeZone), [markers, bars, timeZone])
  // The line's marks fall on its own points; under bars that say their periods, on the point of the bar they fall in.
  const placedPaneMarkers = useMemo(() => {
    if (!drawnPane || !pane?.markers) return []
    const onBars = bars.some((bar) => bar.period) ? placeOnBars(bars) : null
    const onLine = placeAmong([...drawnPane.values.keys()])
    return placeMarkers(
      pane.markers,
      (time) => {
        const at = onBars ? onBars(time) : onLine(time)
        return at !== null && drawnPane.values.has(at) ? at : null
      },
      timeZone,
    )
  }, [pane?.markers, drawnPane, bars, timeZone])

  // A moment of the chart as the interface's locale writes it, on the data's wall clock (the chart's times are shifted
  // to it: read as UTC's, they say it).
  const timeFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        timeZone: 'UTC',
        day: '2-digit',
        month: 'short',
        ...(daily ? { year: 'numeric' as const } : { hour: '2-digit' as const, minute: '2-digit' as const, hourCycle, ...(withSeconds ? { second: '2-digit' as const } : {}) }),
      }),
    [locale, hourCycle, daily, withSeconds],
  )
  const timeText = useCallback((time: number) => timeFormat.format(dateOf(time)), [timeFormat])
  // When a bar was: its moment, or from when to when where it says so ("12 Oct, 11:00:00 – 11:00:10").
  const barText = useCallback(
    (bar: Bar) => (bar.period ? timeFormat.formatRange(dateOf(bar.period.from), dateOf(bar.period.to)) : timeText(bar.time)),
    [timeFormat, timeText],
  )

  const container = useRef<HTMLDivElement>(null)
  const chart = useRef<IChartApi | null>(null)
  const candleSeries = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const candleMarkers = useRef<ISeriesMarkersPluginApi<Time> | null>(null)
  const paneSeries = useRef<ISeriesApi<'Line'> | null>(null)
  const paneMarkers = useRef<ISeriesMarkersPluginApi<Time> | null>(null)
  const lineSeries = useRef(new Map<string, ISeriesApi<'Line'>>())
  const volumeSeries = useRef<ISeriesApi<'Histogram'> | null>(null)

  // What the library's own functions read now (its formatters, the pointer's handler): kept current without making
  // the chart again.
  // The label at the foot of the crosshair says when the bar began, its place on the axis aside.
  const placeText = (time: number) => timeText(drawn.at(time)?.period?.from ?? time)
  const now = { drawn, points, drawnLines, volumePoints, drawnPane, placeText, formatPrice, tick, formatNumber, paneDecimals, locale, hourCycle, glides: animated && !reduce }
  const current = useRef(now)
  useEffect(() => {
    current.current = now
  })
  // What is in view, sent elsewhere: by the glides of the chart there is.
  const views = useRef<ReturnType<typeof viewsOf> | null>(null)

  // The bars in view, for the table: once a move of the view settled.
  const [inView, setInView] = useState<{ from: number; to: number } | null>(null)

  // What is read: the bar under the pointer, else the one the keys reached. By its time: new data may give it another
  // place among the bars.
  const [hovered, setHovered] = useState<number | null>(null)
  const [reached, setReached] = useState<number | null>(null)
  const reachedRef = useRef<number | null>(null)
  const ownTime = hovered ?? (reached !== null && drawn.at(reached) ? reached : null)
  // Or the one of the moment read in a chart beside it (ChartGroup), while nothing is read here.
  const [led, setLed] = useState<number | null>(null)
  const ledRef = useRef<number | null>(null)
  const readTime = ownTime ?? (led !== null && drawn.at(led) ? led : null)

  const letGo = useCallback(() => {
    reachedRef.current = null
    setReached(null)
    chart.current?.clearCrosshairPosition()
  }, [])
  // The bar reached gone from the data, nothing is read any more, nor marked.
  useEffect(() => {
    if (reachedRef.current !== null && !drawn.at(reachedRef.current)) letGo()
  }, [drawn, letGo])
  const hover = useRef((time: number | null) => {
    setHovered(time)
    if (time !== null && reachedRef.current !== null) {
      reachedRef.current = null
      setReached(null)
    }
  })

  // The chart is made once and kept: new data goes into its series. Made again at each refresh, it would lose its zoom.
  useEffect(() => {
    const element = container.current
    if (!element) return
    // As it is made; the effects after this one keep them the page's.
    const made = paletteOf(readChartColours())
    const created = createChart(element, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: made.text,
        fontFamily: getComputedStyle(document.body).fontFamily || 'sans-serif',
        fontSize: 11,
        // The library's licence asks for a link to TradingView on the page: its logo is one.
        attributionLogo: true,
        panes: { enableResize: false, separatorColor: made.axis },
      },
      grid: { vertLines: { visible: false }, horzLines: { color: made.grid } },
      // The horizontal line follows the pointer, not the nearest close: any level is read off the scale.
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: made.axis },
      timeScale: {
        borderColor: made.axis,
        timeVisible: true,
        rightOffset: AFTER_LAST,
        // Given more room or less (made large, the window's own), it shows the same bars, wider or narrower.
        lockVisibleTimeRangeOnResize: true,
        // A day of ten-second bars is thousands of them: they all fit the width.
        minBarSpacing: 0.02,
        tickMarkFormatter: (time: Time, type: TickMarkType) => tickText(time, type, current.current),
      },
      localization: { locale: current.current.locale, timeFormatter: (time: Time) => current.current.placeText(time as number) },
      // The wheel scrolls the page; with ⌘ or Ctrl, or a pinch, it zooms (below). A finger moving up or down scrolls the page.
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true },
    })
    const glides = viewsOf(created, element, () => current.current)
    views.current = glides
    const series = created.addSeries(CandlestickSeries, { ...candleColours(made), borderVisible: true, autoscaleInfoProvider: glides.scaled('prices') })
    let marking = false
    const onCrosshairMove = (event: MouseEventParams<Time>) => {
      // Moved with no event of the pointer's, it is the library's doing: it keeps the crosshair on a pixel while the view
      // slides or zooms, or the prices take another scale, and another bar comes under it. The keys' crosshair, or a
      // group's, goes back on the bar it was on; a pointer's reads the bar now under it.
      const ofItself = !event.sourceEvent && event.point !== undefined
      const held = reachedRef.current ?? ledRef.current
      const bar = ofItself && held !== null ? current.current.drawn.at(held) : undefined
      if (!bar) {
        hover.current(typeof event.time === 'number' && event.point ? event.time : null)
        return
      }
      if (marking) return
      marking = true
      created.setCrosshairPosition(bar.close, bar.time as Time, series)
      marking = false
    }
    created.subscribeCrosshairMove(onCrosshairMove)
    // ⌘ or Ctrl with the wheel, and a trackpad's pinch (which a browser gives as such), zoom about the pointer.
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const scale = created.timeScale()
      const range = scale.getVisibleLogicalRange()
      if (!range) return
      glides.stop()
      const box = element.getBoundingClientRect()
      const about = scale.coordinateToLogical(event.clientX - box.left) ?? (range.from + range.to) / 2
      const next = zoomed(range, Math.exp(event.deltaY * 0.002), about)
      if (next) scale.setVisibleLogicalRange(next)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    let settling: ReturnType<typeof setTimeout> | undefined
    const onViewMove = () => {
      clearTimeout(settling)
      settling = setTimeout(() => {
        const visible = created.timeScale().getVisibleRange()
        setInView(visible ? { from: visible.from as number, to: visible.to as number } : null)
      }, SETTLE_MS)
    }
    created.timeScale().subscribeVisibleTimeRangeChange(onViewMove)

    chart.current = created
    candleSeries.current = series
    candleMarkers.current = createSeriesMarkers(series, [])
    const drawnLines = lineSeries.current

    return () => {
      clearTimeout(settling)
      glides.end()
      views.current = null
      framed.current = null
      element.removeEventListener('wheel', onWheel)
      created.timeScale().unsubscribeVisibleTimeRangeChange(onViewMove)
      created.unsubscribeCrosshairMove(onCrosshairMove)
      created.remove()
      chart.current = null
      candleSeries.current = null
      candleMarkers.current = null
      paneSeries.current = null
      paneMarkers.current = null
      volumeSeries.current = null
      drawnLines.clear()
    }
  }, [])

  // Another look (the theme, the accent, the material): its colours applied where the chart stands. The series of the
  // effect below (a line, the volume) take theirs with their data.
  useEffect(() => {
    chart.current?.applyOptions({
      layout: { textColor: palette.text, panes: { separatorColor: palette.axis } },
      grid: { horzLines: { color: palette.grid } },
      rightPriceScale: { borderColor: palette.axis },
      timeScale: { borderColor: palette.axis },
    })
    candleSeries.current?.applyOptions(candleColours(palette))
  }, [palette])

  // Another language, another length of bar: the axis and the crosshair's label written again.
  useEffect(() => {
    chart.current?.applyOptions({
      localization: { locale, timeFormatter: (time: Time) => current.current.placeText(time as number) },
      timeScale: { secondsVisible: withSeconds, timeVisible: !daily, tickMarkFormatter: (time: Time, type: TickMarkType) => tickText(time, type, current.current) },
    })
  }, [locale, hourCycle, withSeconds, daily])

  const draw = useCallback((moved: readonly Bar[]) => {
    for (const { time, open, high, low, close, volume } of moved) {
      updated(candleSeries.current, { time, open, high, low, close })
      if (volume !== null) updated(volumeSeries.current, { time, value: volume })
    }
  }, [])
  // Its last bar, as it was drawn: one after it pushes the others along.
  const lastTime = useRef<number | null>(null)
  const push = useCallback((change: () => void) => {
    const write = views.current?.pushedFrom(lastTime.current)
    change()
    lastTime.current = current.current.drawn.all().at(-1)?.time ?? null
    write?.()
  }, [])

  // The data of every series goes in here, in one place and in this order.
  const give = useCallback(() => {
    const created = chart.current
    const prices = candleSeries.current
    const scaled = views.current?.scaled
    if (!created || !prices || !scaled) return
    const overlays = lineSeries.current
    // Emptied before a second series joins the prices. Lightweight Charts 5.2.1, given the same times again while it
    // holds a single series, rebuilds one of its two indexes of the time points and keeps the other as it was
    // (DataLayer.setSeriesData, "if there is only 1 series"): from then on, each new set of bars lands at the wrong
    // place, or nowhere. Emptying the series puts the two indexes back in step.
    const alone = () => overlays.size === 0 && !paneSeries.current && !volumeSeries.current
    const joining = () => {
      if (alone()) prices.setData([])
    }

    if (!drawnPane && paneSeries.current) {
      // Removing its only series removes the panel with it.
      created.removeSeries(paneSeries.current)
      paneSeries.current = null
      paneMarkers.current = null
    }
    if (drawnPane && !paneSeries.current) {
      joining()
      const series = created.addSeries(
        LineSeries,
        { color: palette.series, lineWidth: 2, priceLineVisible: false, crosshairMarkerRadius: 3, autoscaleInfoProvider: scaled('pane') },
        PANE,
      )
      paneSeries.current = series
      paneMarkers.current = createSeriesMarkers(series, [])
      const [main, under] = created.panes()
      main?.setStretchFactor(MAIN_PANE_SHARE)
      under?.setStretchFactor(1)
    }
    paneSeries.current?.applyOptions({ color: palette.series })

    // The lines over the prices: those no longer given go, the new ones join.
    const wanted = new Map(drawnLines.map((each) => [each.line.key, each]))
    for (const [key, series] of overlays) {
      if (wanted.has(key)) continue
      created.removeSeries(series)
      overlays.delete(key)
    }
    for (const [key, each] of wanted) {
      const options = { ...lineOptions(each.kind, each.place, palette), priceFormat: { type: 'custom' as const, minMove: 10 ** -decimals, formatter: (value: number) => current.current.formatPrice(value) } }
      const series = overlays.get(key)
      if (series) {
        series.applyOptions(options)
        continue
      }
      joining()
      overlays.set(key, created.addSeries(LineSeries, { ...options, autoscaleInfoProvider: scaled('prices') }))
    }

    // The volume, along the bottom of the prices, on a scale of its own.
    if (!volumePoints && volumeSeries.current) {
      created.removeSeries(volumeSeries.current)
      volumeSeries.current = null
    }
    if (volumePoints && !volumeSeries.current) {
      joining()
      const series = created.addSeries(HistogramSeries, {
        priceScaleId: VOLUME_SCALE,
        priceFormat: { type: 'custom', formatter: (value: number) => current.current.tick(value) },
        color: withAlpha(palette.series, 0.35),
        priceLineVisible: false,
        lastValueVisible: false,
        autoscaleInfoProvider: scaled('volume'),
      })
      series.priceScale().applyOptions({ scaleMargins: { top: VOLUME_TOP_MARGIN, bottom: 0 } })
      volumeSeries.current = series
    } else {
      volumeSeries.current?.applyOptions({ color: withAlpha(palette.series, 0.35) })
    }
    prices.priceScale().applyOptions({ scaleMargins: volumePoints ? PRICE_MARGINS_OVER_VOLUME : PRICE_MARGINS })

    prices.setData(timed(points))
    if (drawnPane) paneSeries.current?.setData(timed(drawnPane.drawn))
    for (const each of drawnLines) {
      const points: DrawnValue[] = each.kind === 'trend' ? trendOf(each.drawn, palette.up, palette.down) : each.drawn
      overlays.get(each.line.key)?.setData(timed(points))
    }
    if (volumePoints) volumeSeries.current?.setData(timed(volumePoints))
    // The bars given are older than what moved since: put back on them.
    draw(drawn.moved())
  }, [points, drawn, drawnLines, drawnPane, volumePoints, palette, decimals, draw])
  useEffect(() => push(give), [give, push])

  // What moves, drawn as it comes: no render of the page for a quote.
  useEffect(() => {
    if (!live) return
    const move = (moving: readonly Candle[]) => push(() => draw(drawn.move(moving)))
    move(live.current() ?? [])
    return live.subscribe(move)
  }, [live, drawn, draw, push])

  // A change of format lays the whole chart out again: only when it does change.
  useEffect(() => {
    candleSeries.current?.applyOptions({
      priceFormat: { type: 'custom', minMove: 10 ** -decimals, formatter: (value: number) => current.current.formatPrice(value) },
    })
  }, [decimals, locale, givenFormatPrice])

  const hasPane = drawnPane !== null
  useEffect(() => {
    if (!hasPane) return
    paneSeries.current?.applyOptions({
      priceFormat: { type: 'custom', minMove: 10 ** -paneDecimals, formatter: (value: number) => current.current.formatNumber(value, current.current.paneDecimals) },
    })
  }, [hasPane, paneDecimals, locale])

  // After the bars they sit on.
  useEffect(() => {
    candleMarkers.current?.setMarkers(seriesMarkers(placedMarkers, palette.tones))
    paneMarkers.current?.setMarkers(seriesMarkers(placedPaneMarkers, palette.tones))
  }, [placedMarkers, placedPaneMarkers, hasPane, palette])

  // The range chosen, of those above the chart.
  const [range, setRange] = useControllableState(givenRange, defaultRange ?? ranges?.[ranges.length - 1]?.value ?? '', onRangeChange)
  const chosen = ranges?.find((each) => each.value === range)

  // What is in view: the whole period, the range chosen, or the moments asked for. After the data of a new view went in
  // (effects run in order); and when the first bars of a view arrive, the chart having had none to frame.
  const focusFrom = focus ? msOf(focus.from) : undefined
  const focusTo = focus ? msOf(focus.to) : undefined
  const span = chosen?.span
  const hasBars = bars.length > 0
  const firstTime = bars[0]?.time
  const last = bars[bars.length - 1]
  // What was framed last, and the bars drawn before these: the same view sent elsewhere glides there, another one is there.
  const framed = useRef<{ view: string | undefined; timeZone: string } | null>(null)
  const barsBefore = useRef(bars)
  useEffect(() => {
    const before = framed.current
    framed.current = hasBars ? { view, timeZone } : null
    const scale = chart.current?.timeScale()
    // With no bars left, there is nowhere to go on to.
    if (!hasBars) views.current?.stop()
    if (!scale || !hasBars) return
    // The bars of before, or those with more after them.
    const lastBefore = barsBefore.current.at(-1)?.time
    const same = barsBefore.current === bars || (before?.view === view && bars.some((bar) => bar.time === lastBefore))
    const glides = before !== null && before.timeZone === timeZone && same
    const send = (from: number, to: number) => views.current?.toTimes(from, to, glides)
    try {
      if (focusFrom !== undefined && focusTo !== undefined && Number.isFinite(focusFrom) && Number.isFinite(focusTo)) {
        send(chartTime(focusFrom, timeZone), chartTime(focusTo, timeZone))
        return
      }
      if (span !== undefined && last && firstTime !== undefined) {
        const from = chartTime(last.t - span, timeZone)
        if (from > firstTime) {
          send(from, last.time)
          return
        }
      }
    } catch {
      // Times the chart holds no bar for: the whole period then.
    }
    views.current?.toWhole(glides)
    // Not again for each new bar of the same view: the zoom is the reader's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, focusFrom, focusTo, span, range, hasBars, timeZone])
  useEffect(() => {
    barsBefore.current = bars
  }, [bars])

  // The link the library's licence asks for (its logo) named in the interface's language, wherever the library puts it
  // (under its last panel); its English title, a tooltip of its own, taken off.
  useEffect(() => {
    const element = container.current
    if (!element || typeof MutationObserver === 'undefined') return
    const named = () =>
      element.querySelectorAll('a').forEach((link) => {
        link.setAttribute('aria-label', words.attribution)
        link.removeAttribute('title')
      })
    named()
    const observer = new MutationObserver(named)
    observer.observe(element, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [words.attribution])

  // Its picture with its markers (the top layer), on the ground it stands on: its own background is transparent.
  useEffect(() => {
    if (!pictureRef) return
    pictureRef.current = () => {
      const taken = chart.current?.takeScreenshot(true)
      return taken ? onGround(taken, groundOf(container.current)) : null
    }
    return () => {
      pictureRef.current = null
    }
  }, [pictureRef])

  // Told of the moment read, once it changes.
  const told = useRef<number | null | undefined>(undefined)
  const onReadRef = useRef(onRead)
  useEffect(() => {
    onReadRef.current = onRead
  })
  useEffect(() => {
    const t = readTime === null ? null : (moments.get(readTime) ?? drawn.at(readTime)?.t ?? null)
    if (told.current === undefined && t === null) {
      told.current = null
      return
    }
    if (told.current === t) return
    told.current = t
    onReadRef.current?.(t)
  }, [readTime, moments, drawn])

  // Read together with the charts beside it: the bar read here is told to them, and theirs is shown here, where it is in view.
  const group = useContext(ChartGroupContext)
  const store = group?.store
  const ownRef = useRef<number | null>(null)
  useEffect(() => {
    const before = ownRef.current
    ownRef.current = ownTime
    if (!store || before === ownTime) return
    if (ownTime !== null) {
      ledRef.current = null
      setLed(null)
    }
    // The rows of all the bar holds are read with it (row-moment.ts).
    const bar = ownTime === null ? undefined : drawn.at(ownTime)
    if (bar) store.set(moments.get(bar.time) ?? bar.t, heldBy(drawn.all(), bar, step))
    else store.set(ownTime === null ? null : (moments.get(ownTime) ?? null))
  }, [store, ownTime, moments, drawn, step])
  useEffect(() => {
    if (!store) return
    const follow = () => {
      if (ownRef.current !== null) return
      // The bar that holds that moment, not the one whose beginning is nearest.
      const moment = store.read()
      const time = moment === null ? null : placeOnBars(drawn.all())(chartTime(moment, timeZone))
      const visible = chart.current?.timeScale().getVisibleRange()
      const near = time === null ? undefined : drawn.at(time)
      const bar = near && (!visible || (near.time >= (visible.from as number) && near.time <= (visible.to as number))) ? near : undefined
      if ((bar?.time ?? null) === ledRef.current) return
      ledRef.current = bar?.time ?? null
      setLed(ledRef.current)
      if (bar && candleSeries.current) chart.current?.setCrosshairPosition(bar.close, bar.time as Time, candleSeries.current)
      else chart.current?.clearCrosshairPosition()
    }
    follow()
    return store.subscribe(follow)
  }, [store, drawn, timeZone])

  // Played to a moment (Playback), what is to come is faint, under a line there: drawn at each frame, by the stylesheet
  // (motion.css), and nothing rendered. The bar of that moment is in the readout, told less often.
  const played = group?.played
  const playedAt = usePlayedMoment()
  useEffect(() => played?.follow(() => drawn.all().map((bar) => bar.t)), [played, drawn])
  useEffect(() => {
    const [element, scale] = [container.current, chart.current?.timeScale()]
    if (!played || !element || !scale) return
    // It fades as that begins, as the lines beside it do (chart-parts.tsx).
    const faint = (progress: number) => element.style.setProperty('--to-come', String(1 + (TO_COME - 1) * progress))
    let fades: (() => void) | null = null
    const faded = () => {
      fades?.()
      fades = null
      faint(1)
    }
    const draw = () => {
      const moment = played.read()
      const bars = drawn.all()
      const x = moment === null || bars.length === 0 ? null : placeIn(scale, bars, moment, step)
      const was = element.hasAttribute('data-played')
      element.toggleAttribute('data-played', x !== null)
      if (x === null) return
      if (!was) {
        faded()
        faint(0)
        fades = play(faint, faded, motionTransitions.easeFast)
      }
      const width = scale.width()
      element.style.setProperty('--played-to', `${Math.max(0, Math.min(width, x))}px`)
      element.style.setProperty('--played-line', x < 0 || x > width ? 'hidden' : 'visible')
      element.style.setProperty('--played-within', `${width}px`)
      element.style.setProperty('--played-under', `${scale.height()}px`)
    }
    draw()
    const stop = played.subscribe(draw)
    scale.subscribeVisibleLogicalRangeChange(draw)
    scale.subscribeSizeChange(draw)
    return () => {
      stop()
      faded()
      scale.unsubscribeVisibleLogicalRangeChange(draw)
      scale.unsubscribeSizeChange(draw)
    }
  }, [played, drawn, step])
  const playedBar = playedAt === null ? null : drawn.all()[atOrBefore(drawn.all().map((bar) => bar.t), playedAt)]

  /** The first and the last of the bars in view (by their index); all of them while the chart says nothing of it. */
  const inViewOf = (shown: readonly Bar[]): [number, number] => {
    const visible = chart.current?.timeScale().getVisibleRange()
    if (!visible || shown.length === 0) return [0, shown.length - 1]
    let first = shown.findIndex((bar) => bar.time >= (visible.from as number))
    let lastIn = shown.findLastIndex((bar) => bar.time <= (visible.to as number))
    if (first === -1 || lastIn === -1 || first > lastIn) first = lastIn = Math.max(0, Math.min(shown.length - 1, lastIn))
    return [first, lastIn]
  }

  /** What a screen reader hears of a bar: its moment, its four prices, its change since the bar before. */
  const said = (bar: Bar, before: Bar | undefined) => {
    const change = before ? changeOf(bar, before) : null
    return words.barSaid({
      time: barText(bar),
      open: formatPrice(bar.open),
      high: formatPrice(bar.high),
      low: formatPrice(bar.low),
      close: formatPrice(bar.close),
      change:
        change === null
          ? undefined
          : change.difference === 0
            ? words.unchanged
            : words.changeSaid({ direction: change.difference > 0 ? 'up' : 'down', change: formatPercent(Math.abs(change.percent)) }),
    })
  }

  const reach = (bar: Bar, before: Bar | undefined, held: boolean) => {
    const created = chart.current
    const prices = candleSeries.current
    reachedRef.current = bar.time
    setReached(bar.time)
    setHovered(null)
    if (created && prices) {
      // Kept in view: the view slides as little as it must, its zoom kept.
      const range = views.current?.goal()
      const at = created.timeScale().timeToIndex(bar.time as Time, true)
      if (range && at !== null) {
        const by = at < range.from + 0.5 ? at - 0.5 - range.from : at > range.to - 0.5 ? at + 0.5 - range.to : 0
        // At once where it is a bar or two, or a key held: the bar read would be ahead of the view.
        if (by !== 0) views.current?.toView({ from: range.from + by, to: range.to + by }, !held && Math.abs(by) > 2)
      }
      created.setCrosshairPosition(bar.close, bar.time as Time, prices)
    }
    announce(said(bar, before))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // The library's link (its logo) keeps its own keys.
    if (event.target !== event.currentTarget) return
    const key = event.key
    if (key === 'Escape') {
      // Nothing read: Escape is left to what is around the chart (a dialog).
      if (reachedRef.current === null) return
      event.preventDefault()
      event.stopPropagation()
      letGo()
      return
    }
    if (key === '+' || key === '=' || key === '-' || key === '_') {
      event.preventDefault()
      const created = chart.current
      const range = views.current?.goal()
      if (!created || !range) return
      const about = reachedRef.current !== null ? created.timeScale().timeToIndex(reachedRef.current as Time, true) : null
      const next = zoomed(range, key === '+' || key === '=' ? ZOOM_IN : ZOOM_OUT, about ?? (range.from + range.to) / 2)
      if (next) views.current?.toView(next)
      return
    }
    const shown = drawn.all()
    const n = shown.length
    const [first, lastIn] = inViewOf(shown)
    const page = Math.max(1, Math.round((lastIn - first + 1) / 10))
    const at = shown.findLastIndex((bar) => bar.time === reachedRef.current)
    const moves: Record<string, () => number> = {
      ArrowRight: () => (at === -1 ? first : Math.min(n - 1, at + 1)),
      ArrowLeft: () => (at === -1 ? lastIn : Math.max(0, at - 1)),
      PageUp: () => (at === -1 ? first : Math.min(n - 1, at + page)),
      PageDown: () => (at === -1 ? lastIn : Math.max(0, at - page)),
      Home: () => first,
      End: () => lastIn,
    }
    const move = moves[key]
    if (!move) return
    event.preventDefault()
    if (n === 0) {
      announce(words.noBarSaid)
      return
    }
    const to = move()
    reach(shown[to], shown[to - 1], event.repeat)
  }

  // The table: the bars in view, the last of them where they are too many.
  const rows = useMemo(() => {
    const within = inView ? bars.flatMap((bar, index) => (bar.time >= inView.from && bar.time <= inView.to ? [index] : [])) : bars.map((_, index) => index)
    return { shown: within.slice(-TABLE_ROWS), total: within.length }
  }, [bars, inView])

  // Kept from one render to the next: the table is drawn again when its bars change, not as the pointer moves.
  const lineCells = useMemo(
    () => drawnLines.map((each) => ({ key: each.line.key, label: each.line.label, swatch: swatchOf(each.kind, each.place), dashed: each.kind === 'band', values: each.values })),
    [drawnLines],
  )
  const paneLabel = pane?.label
  const paneCell = useMemo(
    () => (paneLabel !== undefined && drawnPane ? { label: paneLabel, values: drawnPane.values, decimals: paneDecimals } : null),
    [paneLabel, drawnPane, paneDecimals],
  )
  const caption = rows.total > rows.shown.length ? words.tableCapped({ name, shown: rows.shown.length, total: rows.total }) : words.tableCaption(name)
  // Each bar is given back to `details` as it came: one of the application's own.
  const detailsOf = details as ((bar: Candle) => ChartDetail[]) | undefined

  return (
    <div className={cn('flex w-full flex-col gap-2 contain-inline-size', className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <Readout
          bars={bars}
          drawn={drawn}
          readTime={readTime ?? playedBar?.time ?? null}
          timeText={timeText}
          barText={barText}
          formatPrice={formatPrice}
          volumeLabel={volumeLabel ?? words.volume}
          showVolume={volumePoints !== null}
          lines={lineCells}
          pane={paneCell}
          details={detailsOf}
        />
        {ranges && ranges.length > 0 && (
          <SegmentedControl
            size="sm"
            aria-label={words.period}
            options={ranges.map((each) => ({ value: each.value, label: each.label }))}
            value={range}
            onChange={setRange}
          />
        )}
      </div>
      <div className="relative" style={{ height }}>
        {/* The plot, one stop of the keyboard: the arrows read its bars, plus and minus zoom. Not an image: the
            library's link stays reachable inside it. While the bars are on their way, the library's drawing (its frame,
            its link) is hidden under the skeleton; the plot keeps its place and its ring. */}
        <div
          ref={container}
          role="application"
          aria-label={name}
          aria-describedby={hintId}
          aria-busy={loading || undefined}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) letGo()
          }}
          className={cn('absolute inset-0 rounded-lg', loading && '[&>*]:invisible')}
        />
        {loading ? <CandlesSkeleton /> : <NoBars drawn={drawn} />}
      </div>
      <p className="text-[11px] text-muted-foreground">{NOTICE}</p>
      <p id={hintId} className="sr-only">
        {words.keysHint}
      </p>
      <BarsTable
        caption={caption}
        bars={bars}
        rows={rows.shown}
        barText={barText}
        formatPrice={formatPrice}
        volumeLabel={volumePoints !== null ? (volumeLabel ?? words.volume) : null}
        lines={lineCells}
        pane={paneCell}
        details={detailsOf}
      />
    </div>
  )
}

/** The change of a bar's close since the close before: in its price, and in points of a percentage. */
function changeOf(bar: Bar, before: Bar): { difference: number; percent: number } {
  const difference = bar.close - before.close
  return { difference, percent: before.close === 0 ? 0 : (difference / before.close) * 100 }
}

/** A view zoomed about a place of the time scale (a logical index): fewer bars in it, or more; never fewer than five (`null`). */
function zoomed(view: View, factor: number, about: number): View | null {
  const from = about - (about - view.from) * factor
  const to = about + (view.to - about) * factor
  return to - from < FEWEST_BARS ? null : { from, to }
}

/**
 * Where a moment is drawn, in pixels: along the bar that holds it, from its left to its right for as long as it lasts
 * (*step*, or its own period); in a pause after it, at its right.
 */
function placeIn(scale: ITimeScaleApi<Time>, bars: readonly Bar[], moment: number, step: number): number | null {
  const held = bars[Math.max(0, atOrBefore(bars.map((bar) => bar.t), moment))]
  const { from, to } = heldBy(bars, held, step)
  const along = to > from ? Math.max(0, Math.min(1, (moment - from) / (to - from))) : 1
  const index = scale.timeToIndex(held.time as Time, true)
  // The library places whole bars only, by their middle.
  const [middle, next] = [index, index === null ? null : index + 1].map((at) => (at === null ? null : scale.logicalToCoordinate(at as number as Logical)))
  return middle === null || next === null ? null : middle + (next - middle) * (along - 0.5)
}

/** What the glides of a chart's view read of it, as it is now. */
interface InChart {
  drawn: DrawnBars
  points: readonly DrawnCandle[]
  drawnLines: readonly { drawn: readonly DrawnValue[] }[]
  volumePoints: readonly DrawnValue[] | null
  drawnPane: { drawn: readonly DrawnValue[] } | null
  glides: boolean
}

/** The view of a chart sent elsewhere: by the library's own calls, glided to where it can be seen going (glide-view.ts). */
function viewsOf(created: IChartApi, element: HTMLElement, now: () => InChart) {
  const scale = created.timeScale()
  const look = (): View | null => scale.getVisibleLogicalRange()
  const times = () => {
    const { points, drawn, drawnLines, drawnPane } = now()
    return timesOf([points, drawn.moved(), ...drawnLines.map((line) => line.drawn), drawnPane?.drawn ?? []])
  }
  const way = glidingView({
    look,
    show: (view) => scale.setVisibleLogicalRange(view),
    measure: () => {
      const { drawn, drawnLines, volumePoints, drawnPane } = now()
      const all = times()
      const prices = [drawn.all(), ...drawnLines.map((line) => line.drawn)]
      return (view) => {
        const volume = volumePoints && spanIn([volumePoints], all, view)
        return {
          prices: spanIn(prices, all, view),
          volume: volume && { min: Math.min(0, volume.min), max: Math.max(0, volume.max) },
          pane: drawnPane && spanIn([drawnPane.drawn], all, view),
        }
      }
    },
  })
  // Taken in hand, it stays where it is, and nothing moves it until it is let go of.
  let held = false
  const take = () => {
    held = true
    way.stop()
  }
  const letGo = () => {
    held = false
  }
  element.addEventListener('pointerdown', take, { capture: true })
  window.addEventListener('pointerup', letGo)
  window.addEventListener('pointercancel', letGo)
  // Nothing is animated in a test, nor seen in a tab that is hidden.
  const still = () => !now().glides || held || document.hidden || typeof element.animate !== 'function'
  /** On its way because bars came, not because it was sent. */
  let pushed = false
  const send = (to: View, arrive: () => void, glides: boolean, transition?: Transition) => {
    pushed = false
    if (!glides || still() || !(to.to >= to.from)) {
      way.stop()
      return arrive()
    }
    // The library shows two bars at least.
    way.send({ to: { from: Math.min(to.from, to.to - 1), to: to.to }, arrive, transition })
  }
  return {
    goal: way.goal,
    stop: way.stop,
    /** The scale *name* of a series: what the glide says of it on its way, the library's own at rest. */
    scaled: (name: ScaleName) => (own: () => AutoscaleInfo | null) => {
      const span = way.span(name)
      return span ? { ...own(), priceRange: { minValue: span.min, maxValue: span.max } } : own()
    },
    /** Asked for by the page: two moments, or all of it. */
    toTimes: (from: number, to: number, glides: boolean) => {
      const at = (time: number) => scale.timeToIndex(time as Time, true) ?? Number.NaN
      send({ from: at(from), to: at(to) }, () => scale.setVisibleRange({ from: from as Time, to: to as Time }), glides)
    },
    toWhole: (glides: boolean) => {
      const count = glides ? times().length : 0
      send({ from: 0, to: count - 1 + AFTER_LAST }, () => scale.fitContent(), glides && count > 0)
    },
    /** Asked for by a key. */
    toView: (view: View, glides = true) => send(view, () => scale.setVisibleLogicalRange(view), glides, motionTransitions.easeFast),
    /**
     * Read before the bars change, *last* being the last of them: gives what to do after. Bars added while that one was in
     * view, the library moves the others at once to make room: they are put back where they were, and glide. Sent somewhere
     * meanwhile, the view goes on.
     */
    pushedFrom: (last: number | null) => {
      const before = look()
      const aim = way.goal()
      const place = last === null ? null : scale.timeToIndex(last as Time, false)
      if (still() || (way.going() && !pushed) || !before || !aim || place === null) return undefined
      // In view as the library has it: a part of it is enough.
      if (place < Math.floor(before.from) || place > Math.ceil(before.to)) return undefined
      return () => {
        const after = look()
        const now = scale.timeToIndex(last as Time, false)
        if (!after || now === null) return
        // Counted anew: bars may have left at the other end.
        const anew = now - place
        const by = after.from - before.from - anew
        if (by < 0.5 || by > MOST_PUSHED || Math.abs(after.to - after.from - (before.to - before.from)) > 0.01) return
        const to = { from: aim.from + anew + by, to: aim.to + anew + by }
        way.send({ from: { from: before.from + anew, to: before.to + anew }, to, arrive: () => scale.setVisibleLogicalRange(to) })
        pushed = true
      }
    },
    end: () => {
      way.stop()
      element.removeEventListener('pointerdown', take, { capture: true })
      window.removeEventListener('pointerup', letGo)
      window.removeEventListener('pointercancel', letGo)
    },
  }
}

// What a tick of the time axis shows, by its kind (the library's TickMarkType: a year, a month, a day, a time, a time to
// the second).
const TICK_PARTS: Intl.DateTimeFormatOptions[] = [
  { year: 'numeric' },
  { month: 'short' },
  { day: 'numeric' },
  { hour: '2-digit', minute: '2-digit' },
  { hour: '2-digit', minute: '2-digit', second: '2-digit' },
]
const tickFormats = new Map<string, Intl.DateTimeFormat>()

/** A tick of the time axis, as the interface's locale writes it, on the data's wall clock (read as UTC's). */
function tickText(time: Time, type: TickMarkType, at: { locale: string; hourCycle: Intl.DateTimeFormatOptions['hourCycle'] }): string {
  const kind = Number(type)
  const key = `${at.locale}|${at.hourCycle ?? ''}|${kind}`
  let format = tickFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(at.locale, { timeZone: 'UTC', hourCycle: kind >= 3 ? at.hourCycle : undefined, ...TICK_PARTS[kind] })
    tickFormats.set(key, format)
  }
  return format.format(dateOf(time as number))
}

interface LineCell {
  key: string
  label: string
  swatch: string
  dashed: boolean
  values: Map<number, number>
}

interface PaneCell {
  label: string
  values: Map<number, number>
  decimals: number
}

interface ReadoutProps {
  bars: Bar[]
  /** The bars as they are drawn, those that move among them. */
  drawn: DrawnBars
  readTime: number | null
  timeText: (time: number) => string
  barText: (bar: Bar) => string
  formatPrice: (value: number) => string
  volumeLabel: string
  showVolume: boolean
  lines: LineCell[]
  pane: PaneCell | null
  details?: (bar: Candle) => ChartDetail[]
}

/** A figure of the readout: its label, and its value as it is written for the bar read. */
interface Figure {
  key: string
  label: string
  /** What the eye reads in place of the label: a letter; nothing (`null`) where the value says what it is, a change by its sign. */
  letter?: string | null
  /** `null` where this bar has none: the first has no change. */
  value: string | null
  /** Its colour, where it has a tone. */
  tone?: string
  /** The line it is the value of, drawn beside its label. */
  line?: LineCell
  /** Nothing to read: said to a screen reader, left blank to the eye, where a dash beside a line's own reads as another. */
  blank?: boolean
}

// What keeps the place of the widest text its cell may hold (`data-room`), unseen, under what it holds now.
const HELD = 'inline-grid after:invisible after:h-0 after:overflow-hidden after:content-[attr(data-room)]'

/** The figures of the bar read, or of the last bar: its moment, its four prices, its change, its volume, its lines. */
function Readout({ bars, drawn, readTime, timeText, barText, formatPrice, volumeLabel, showVolume, lines, pane, details }: ReadoutProps) {
  const words = useMessages().candles
  const { formatNumber, formatPercent } = useFormat()
  const { tick } = useChartFormat()
  // This readout drawn again as a bar moves, the page not.
  const shown = useSyncExternalStore(drawn.subscribe, drawn.all, drawn.all)
  const lastBar = shown.at(-1)
  const isLast = readTime === null
  const index = isLast ? shown.length - 1 : shown.findLastIndex((each) => each.time === readTime)
  const bar = shown[index] ?? null
  const time = isLast ? (bar?.time ?? null) : readTime

  const figuresOf = useCallback(
    (each: Bar, before: Bar | null): Figure[] => {
      const change = before ? changeOf(each, before) : null
      return [
        { key: 'open', label: words.open, letter: words.openShort, value: formatPrice(each.open) },
        { key: 'high', label: words.high, letter: words.highShort, value: formatPrice(each.high) },
        { key: 'low', label: words.low, letter: words.lowShort, value: formatPrice(each.low) },
        { key: 'close', label: words.close, letter: words.closeShort, value: formatPrice(each.close) },
        {
          key: 'change',
          label: words.change,
          letter: null,
          value: change ? `${signOf(change.difference)}${formatPrice(Math.abs(change.difference))} (${formatPercent(change.percent, true)})` : null,
          tone: change ? TONE_TEXT[toneOf(change.difference)] : undefined,
        },
        ...(showVolume ? [{ key: 'volume', label: volumeLabel, value: each.volume === null ? '—' : tick(each.volume) }] : []),
        ...lines.map((line) => {
          const value = line.values.get(each.time)
          return { key: `line:${line.key}`, label: line.label, line, value: value === undefined ? '—' : formatPrice(value), blank: value === undefined }
        }),
        ...(pane ? [{ key: 'pane', label: pane.label, value: formatNumber(pane.values.get(each.time), pane.decimals) }] : []),
        ...(details?.(each.given) ?? []).map(({ label, value }) => ({ key: `detail:${label}`, label, value })),
      ]
    },
    [words, formatPrice, formatPercent, formatNumber, tick, showVolume, volumeLabel, lines, pane, details],
  )
  // Each figure at its widest: its place is as wide for every bar, so that nothing moves as they are read, neither the
  // figures nor the plot under them, a line of figures more or fewer.
  const rooms = useMemo(() => {
    const widest = new Map<string, string>()
    const keep = (key: string, text: string | null) => {
      if (text !== null && text.length > (widest.get(key)?.length ?? 0)) widest.set(key, text)
    }
    for (const index of sampleOf(bars)) {
      keep('time', barText(bars[index]))
      for (const figure of figuresOf(bars[index], bars[index - 1] ?? null)) keep(figure.key, figure.value)
    }
    // A line may hold a few bars only (a trade's price, while it is held), which the sample misses: it is asked itself.
    for (const line of lines) for (const value of extremesOf(line.values)) keep(`line:${line.key}`, formatPrice(value))
    if (pane) for (const value of extremesOf(pane.values)) keep('pane', formatNumber(value, pane.decimals))
    for (const word of [words.lastBar, words.bar, words.noBar]) keep('label', word)
    return widest
  }, [bars, barText, figuresOf, words, lines, pane, formatPrice, formatNumber])

  if (time === null) return <div className="min-h-10" />
  // Over a gap, the last bar's figures keep their places, unseen.
  const figures = bar ? figuresOf(bar, shown[index - 1] ?? null) : lastBar ? figuresOf(lastBar, null) : []

  return (
    <dl className="flex min-h-10 flex-wrap content-start items-baseline gap-x-4 gap-y-1 text-xs tabular-nums">
      <div className="flex items-baseline gap-1.5">
        <dt data-room={rooms.get('label')} className={cn(HELD, 'text-muted-foreground')}>
          {isLast ? words.lastBar : bar ? words.bar : words.noBar}
        </dt>
        <dd data-room={rooms.get('time')} className={cn(HELD, 'text-foreground')}>
          {bar ? barText(bar) : timeText(time)}
        </dd>
      </div>
      {figures.map(({ key, label, letter, value, tone, line, blank }) => (
        <div key={key} className={cn('flex items-baseline', letter ? 'gap-1' : 'gap-1.5', (!bar || value === null) && 'invisible')}>
          {letter === null ? (
            <dt className="sr-only">{label}</dt>
          ) : letter ? (
            <dt className="text-muted-foreground">
              <span aria-hidden>{letter}</span>
              <span className="sr-only">{label}</span>
            </dt>
          ) : (
            <dt className="flex items-baseline gap-1.5 text-muted-foreground">
              {line && (
                <span
                  aria-hidden
                  className={cn('w-3 self-center', line.dashed ? 'border-t-2 border-dashed' : 'h-0.5 rounded-full')}
                  style={line.dashed ? { borderColor: line.swatch } : { background: line.swatch }}
                />
              )}
              {label}
            </dt>
          )}
          <dd data-room={rooms.get(key)} className={cn(HELD, tone ?? 'text-foreground')}>
            {blank ? <span className="sr-only">{value}</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The sign of a change of price, written before its size: a true minus, as the locale's numbers write it. */
const signOf = (difference: number) => (difference > 0 ? '+' : difference < 0 ? '\u2212' : '')

interface BarsTableProps {
  caption: string
  bars: Bar[]
  rows: number[]
  barText: (bar: Bar) => string
  formatPrice: (value: number) => string
  volumeLabel: string | null
  lines: LineCell[]
  pane: PaneCell | null
  details?: (bar: Candle) => ChartDetail[]
}

/**
 * The bars in view, as a table for a screen reader: the last hundred of them at most (the keys reach every bar). In a
 * box of its own: a table is never narrower than its rows, and one made 1 px wide stood as wide as its text.
 */
const BarsTable = memo(function BarsTable({ caption, bars, rows, barText, formatPrice, volumeLabel, lines, pane, details }: BarsTableProps) {
  const { candles: words, chart: chartWords } = useMessages()
  const { formatNumber, formatPercent } = useFormat()
  const { tick } = useChartFormat()
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{words.time}</th>
            <th scope="col">{words.open}</th>
            <th scope="col">{words.high}</th>
            <th scope="col">{words.low}</th>
            <th scope="col">{words.close}</th>
            <th scope="col">{words.change}</th>
            {volumeLabel && <th scope="col">{volumeLabel}</th>}
            {lines.map((line) => (
              <th key={line.key} scope="col">
                {line.label}
              </th>
            ))}
            {pane && <th scope="col">{pane.label}</th>}
            {details && <th scope="col">{chartWords.detailsColumn}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((index) => {
            const bar = bars[index]
            const before = bars[index - 1]
            const change = before ? changeOf(bar, before) : null
            return (
              <tr key={bar.time}>
                <th scope="row">{barText(bar)}</th>
                <td>{formatPrice(bar.open)}</td>
                <td>{formatPrice(bar.high)}</td>
                <td>{formatPrice(bar.low)}</td>
                <td>{formatPrice(bar.close)}</td>
                <td>{change ? formatPercent(change.percent, true) : '—'}</td>
                {volumeLabel && <td>{bar.volume === null ? '—' : tick(bar.volume)}</td>}
                {lines.map((line) => {
                  const value = line.values.get(bar.time)
                  return <td key={line.key}>{value === undefined ? '—' : formatPrice(value)}</td>
                })}
                {pane && <td>{formatNumber(pane.values.get(bar.time), pane.decimals)}</td>}
                {details && <td>{detailsText(details(bar.given))}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
})

/** Said where there is no bar to draw: gone with the first, one that moves (`live`) before the data has any included. */
function NoBars({ drawn }: { drawn: DrawnBars }) {
  const words = useMessages().candles
  const none = () => drawn.all().length === 0
  if (!useSyncExternalStore(drawn.subscribe, none, none)) return null
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <EmptyText>{words.noBars}</EmptyText>
    </div>
  )
}

/** Candles of a skeleton, each where its body sits (its bottom and its height, a share of the plot): a rise, a fall. */
const SKELETON_CANDLES: [number, number][] = [
  [22, 16], [26, 12], [24, 18], [30, 14], [34, 20], [40, 12], [38, 16], [44, 18], [50, 14], [54, 20], [48, 16], [44, 12],
  [46, 18], [52, 14], [58, 20], [62, 12], [56, 18], [50, 14], [54, 16], [60, 20], [66, 12], [62, 16], [58, 14], [64, 18],
]

/** A skeleton of candles where the bars are on their way: their places fixed, so that it does not move. */
function CandlesSkeleton() {
  return (
    <div className="absolute inset-0 flex gap-[1.5%] px-[2%] pb-6 pt-4">
      {SKELETON_CANDLES.map(([bottom, height], index) => (
        <div key={index} className="relative flex-1">
          <Skeleton className="absolute inset-x-0 rounded-sm" style={{ bottom: `${bottom}%`, height: `${height}%` }} />
        </div>
      ))}
    </div>
  )
}

