import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { allSeriesOf, resetCharts, seriesOf, theChart } from '../../test/fake-charts.js'
import { IoitiProvider } from '../components/IoitiProvider.js'
import { fr } from '../locales/fr.js'
import { fakeAnimations } from '../test/animations.js'
import { CandlestickChart } from './CandlestickChart.js'
import type { Candle, CandleGap, CandleLive, CandlePicture } from './types.js'

const at = (iso: string) => new Date(iso).getTime()
/** A wall clock's moment as the chart is given it: seconds, as if it were UTC's. */
const wall = (iso: string) => at(`${iso}Z`) / 1000

// Five minutes of a market in New York, from its opening: 09:30 there is 14:30 in UTC. Nothing traded at 09:33.
const DAY: (Candle | CandleGap)[] = [
  { t: '2026-12-21T14:30:00Z', open: 100, high: 101, low: 99.5, close: 100.5, volume: 1200 },
  { t: '2026-12-21T14:31:00Z', open: 100.5, high: 102, low: 100, close: 101.5, volume: 1500 },
  { t: '2026-12-21T14:32:00Z', open: 101.5, high: 101.8, low: 100.8, close: 101, volume: 900 },
  { t: '2026-12-21T14:33:00Z' },
  { t: '2026-12-21T14:34:00Z', open: 101, high: 101.2, low: 100, close: 100.2, volume: 700 },
]

/** `count` bars of a minute from 14:30 UTC, each a little higher. */
function minutes(count: number): Candle[] {
  return Array.from({ length: count }, (_, index) => {
    const open = 100 + index / 10
    return { t: at('2026-12-21T14:30:00Z') + index * 60_000, open, high: open + 0.5, low: open - 0.5, close: open + 0.1 }
  })
}

const readout = () => document.querySelector('dl') as HTMLElement
const plot = () => screen.getByRole('application', { name: 'Candlestick chart' })
const said = () => document.querySelector('[data-ioiti-announcer="polite"]')
/** The text with its no-break and thin spaces (a period's, around its dash) made spaces. */
const spaced = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u2009\u202f]/g, ' ')

beforeEach(resetCharts)
afterEach(() => vi.useRealTimers())

describe('CandlestickChart', () => {
  it('draws the bars on the wall clock of their time zone, a moment with none a gap', () => {
    render(<CandlestickChart data={DAY} timeZone="America/New_York" />)
    const candles = seriesOf(theChart(), 'Candlestick')!
    expect(candles.data).toEqual([
      { time: wall('2026-12-21T09:30:00'), open: 100, high: 101, low: 99.5, close: 100.5 },
      { time: wall('2026-12-21T09:31:00'), open: 100.5, high: 102, low: 100, close: 101.5 },
      { time: wall('2026-12-21T09:32:00'), open: 101.5, high: 101.8, low: 100.8, close: 101 },
      { time: wall('2026-12-21T09:33:00') },
      { time: wall('2026-12-21T09:34:00'), open: 101, high: 101.2, low: 100, close: 100.2 },
    ])
    // Up hollow, down filled: the way a bar went is not its colour alone.
    expect(candles.options.upColor).toMatch(/^rgba\(.*, 0\.25\)$/)
    expect(candles.options.downColor).toBe(candles.options.borderDownColor)
  })

  it("carries what the library's licence asks for on the page: its notice, and a link, its logo", () => {
    render(<CandlestickChart data={DAY} />)
    expect(screen.getByText('TradingView Lightweight Charts™ Copyright (c) 2025 TradingView, Inc. https://www.tradingview.com/')).toBeInTheDocument()
    expect(theChart().options.layout.attributionLogo).toBe(true)
  })

  it('keeps the bars it shows as its room changes', () => {
    render(<CandlestickChart data={DAY} />)
    expect(theChart().options.timeScale.lockVisibleTimeRangeOnResize).toBe(true)
  })

  it('reads the last bar, and its change since the close before', () => {
    render(<CandlestickChart data={DAY} timeZone="America/New_York" />)
    const text = readout().textContent
    expect(text).toContain('Last bar')
    expect(text).toContain('21 Dec, 09:34')
    expect(text).toContain('101.00')
    expect(text).toContain('101.20')
    expect(text).toContain('100.00')
    expect(text).toContain('100.20')
    expect(text).toContain('\u22120.80')
    expect(text).toContain('\u22120.79%')
    expect(text).toContain('700')
    // The letters are for the eye; a screen reader hears the words.
    expect(within(readout()).getByText('Open')).toHaveClass('sr-only')
  })

  it('reads the bar under the pointer, and tells its moment, in milliseconds', () => {
    const onRead = vi.fn()
    render(<CandlestickChart data={DAY} timeZone="America/New_York" onRead={onRead} />)
    act(() => theChart().hover(wall('2026-12-21T09:31:00')))
    expect(readout().textContent).toContain('21 Dec, 09:31')
    expect(readout().textContent).toContain('102.00')
    expect(onRead).toHaveBeenLastCalledWith(at('2026-12-21T14:31:00Z'))

    // A moment with no bar says so.
    act(() => theChart().hover(wall('2026-12-21T09:33:00')))
    expect(readout().textContent).toContain('No bar21 Dec, 09:33')
    expect(onRead).toHaveBeenLastCalledWith(at('2026-12-21T14:33:00Z'))

    act(() => theChart().hover())
    expect(readout().textContent).toContain('Last bar')
    expect(onRead).toHaveBeenLastCalledWith(null)
  })

  it('holds each figure in a place as wide as its widest, so that nothing moves as the bars are read', () => {
    // The first closes at 9.5, the third at 1,234.5: the prices are not all as long.
    const bars = [
      { t: '2026-12-21T14:30:00Z', open: 9, high: 9.5, low: 9, close: 9.5, volume: 900 },
      { t: '2026-12-21T14:31:00Z' },
      { t: '2026-12-21T14:32:00Z', open: 9.5, high: 1234.5, low: 9.5, close: 1234.5, volume: 39_900 },
      { t: '2026-12-21T14:33:00Z', open: 20, high: 20, low: 20, close: 20 },
    ]
    render(<CandlestickChart data={bars} />)
    const places = () => [...readout().children].map((cell) => [cell.querySelector('dt')!.textContent, cell.querySelector('dd')!.getAttribute('data-room')])
    const held = places()
    expect(held).toEqual([
      ['Last bar', '21 Dec, 14:30'],
      ['OOpen', '20.00'],
      ['HHigh', '1,234.50'],
      ['LLow', '20.00'],
      ['CClose', '1,234.50'],
      // The greatest change is the longest: +1,225.00 (+12894.74%).
      ['Change', '+1,225.00 (+12894.74%)'],
      ['Volume', '39.9k'],
    ])
    // Read, a bar keeps the same places: the first, which has no change to say; a gap, whose figures are unseen; one
    // whose volume is not known.
    act(() => theChart().hover(wall('2026-12-21T14:30:00')))
    expect(places().slice(1)).toEqual(held.slice(1))
    expect(within(readout()).getByText('Change').parentElement).toHaveClass('invisible')
    act(() => theChart().hover(wall('2026-12-21T14:31:00')))
    expect(places().slice(1)).toEqual(held.slice(1))
    expect(within(readout()).getByText('Open').closest('div')).toHaveClass('invisible')
    act(() => theChart().hover(wall('2026-12-21T14:33:00')))
    expect(places().slice(1)).toEqual(held.slice(1))
    expect(readout().textContent).toContain('Volume—')
  })

  it('keeps the place of a line that holds a few bars of a day, left blank to the eye where it has no value', () => {
    // A trade held for three of a thousand bars: too few for the bars sampled to meet it.
    const bars = Array.from({ length: 1000 }, (_, index) => ({ t: at('2026-12-21T09:00:00Z') + index * 10_000, open: 5, high: 5, low: 5, close: 5 }))
    const held = bars.slice(501, 504).map(({ t }, index) => ({ t, value: 1234.5 - index * 1000 }))
    render(<CandlestickChart data={bars} lines={[{ key: 'bought', label: 'Bought', kind: 'level', points: held }]} />)
    const value = () => within(readout()).getByText('Bought').closest('div')!.querySelector('dd')!
    expect(value()).toHaveAttribute('data-room', '1,234.50')
    expect(within(value()).getByText('—')).toHaveClass('sr-only')
    expect(value().textContent).toBe('—')
    act(() => theChart().hover(wall('2026-12-21T09:00:00') + 502 * 10))
    expect(value()).toHaveAttribute('data-room', '1,234.50')
    expect(value().textContent).toBe('234.50')
    expect(within(value()).getByText('234.50')).not.toHaveClass('sr-only')
  })

  it('writes when a bar of no fixed length began and ended, in place of its place on the axis', async () => {
    const user = userEvent.setup()
    // Range bars: the second began in the same ten seconds as the first, and stands a second after it on the axis.
    const range = (t: string, from: string, to: string) => ({ t, open: 100, high: 100.5, low: 100, close: 100.5, period: { from, to } })
    render(
      <CandlestickChart
        timeZone="America/New_York"
        data={[
          range('2026-12-21T14:30:00Z', '2026-12-21T14:30:00Z', '2026-12-21T14:30:10Z'),
          range('2026-12-21T14:30:01Z', '2026-12-21T14:30:00Z', '2026-12-21T14:31:20Z'),
        ]}
      />,
    )
    expect(spaced(readout().textContent)).toContain('21 Dec, 09:30:00 – 09:31:20')
    expect(within(screen.getByRole('table')).getAllByRole('rowheader').map((cell) => spaced(cell.textContent))).toEqual([
      '21 Dec, 09:30:00 – 09:30:10',
      '21 Dec, 09:30:00 – 09:31:20',
    ])
    // The crosshair's label is one moment: when it began.
    const { timeFormatter } = theChart().options.localization as { timeFormatter: (time: number) => string }
    expect(timeFormatter(wall('2026-12-21T09:30:01'))).toBe('21 Dec, 09:30:00')
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    await waitFor(() => expect(spaced(said()?.textContent)).toContain('21 Dec, 09:30:00 – 09:31:20: open 100.00'))
  })

  it('shows the seconds where a bar begins within a minute, whatever its length', () => {
    const every = (seconds: number) =>
      Array.from({ length: 3 }, (_, index) => ({ t: at('2026-12-21T14:30:00Z') + index * seconds * 1000, open: 1, high: 1, low: 1, close: 1 }))
    const { rerender } = render(<CandlestickChart data={every(90)} />)
    act(() => theChart().hover(wall('2026-12-21T14:31:30')))
    expect(readout().textContent).toContain('21 Dec, 14:31:30')
    expect(theChart().options.timeScale.secondsVisible).toBe(true)
    act(() => theChart().hover())
    rerender(<CandlestickChart data={every(120)} />)
    expect(readout().textContent).toMatch(/21 Dec, 14:34(?!:)/)
    expect(theChart().options.timeScale.secondsVisible).toBe(false)
  })

  it('is one stop of the keyboard, whose arrows read the bars in view and say each', async () => {
    const user = userEvent.setup()
    const onRead = vi.fn()
    render(<CandlestickChart data={DAY} timeZone="America/New_York" onRead={onRead} />)
    await user.tab()
    expect(plot()).toHaveFocus()
    expect(plot()).toHaveAccessibleDescription(/Arrows go from bar to bar/)

    // From the right: the latest bar first.
    await user.keyboard('{ArrowLeft}')
    expect(theChart().crosshair).toEqual({ price: 100.2, time: wall('2026-12-21T09:34:00') })
    expect(readout().textContent).toContain('21 Dec, 09:34')
    await waitFor(() =>
      expect(said()).toHaveTextContent('21 Dec, 09:34: open 101.00, high 101.20, low 100.00, close 100.20, down 0.79%'),
    )
    expect(onRead).toHaveBeenLastCalledWith(at('2026-12-21T14:34:00Z'))

    // The gap is no bar to reach.
    await user.keyboard('{ArrowLeft}')
    expect(readout().textContent).toContain('21 Dec, 09:32')
    await user.keyboard('{Home}')
    expect(readout().textContent).toContain('21 Dec, 09:30')
    await waitFor(() => expect(said()).toHaveTextContent('21 Dec, 09:30: open 100.00, high 101.00, low 99.50, close 100.50'))
    await user.keyboard('{End}')
    expect(readout().textContent).toContain('21 Dec, 09:34')

    // A pointer moved over the chart takes over from the keys.
    act(() => theChart().hover(wall('2026-12-21T09:31:00')))
    expect(readout().textContent).toContain('21 Dec, 09:31')
    act(() => theChart().hover())
    expect(readout().textContent).toContain('Last bar')
  })

  it('keeps the bar reached: marked while the library carries the crosshair with the view, read by its time in new data', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<CandlestickChart data={DAY} timeZone="America/New_York" />)
    await user.tab()
    await user.keyboard('{End}{ArrowLeft}')
    const third = { price: (DAY[2] as { close: number }).close, time: wall('2026-12-21T09:32:00') }
    expect(theChart().crosshair).toEqual(third)
    act(() => theChart().carry(wall('2026-12-21T09:31:00')))
    expect(theChart().crosshair).toEqual(third)
    expect(readout().textContent).toContain('Bar21 Dec, 09:32')

    // The first bar gone, the one read has another place among the bars, and is still the one read.
    rerender(<CandlestickChart data={DAY.slice(1)} timeZone="America/New_York" />)
    expect(readout().textContent).toContain('Bar21 Dec, 09:32')
    await user.keyboard('{ArrowLeft}')
    expect(readout().textContent).toContain('Bar21 Dec, 09:31')
    // Gone itself, nothing is read any more, nor marked.
    rerender(<CandlestickChart data={DAY.slice(2)} timeZone="America/New_York" />)
    expect(readout().textContent).toContain('Last bar')
    expect(theChart().crosshair).toBeNull()

  })

  it('reads the bar that comes under a pointer at rest, as the view slides under it', () => {
    render(<CandlestickChart data={DAY} timeZone="America/New_York" />)
    act(() => theChart().hover(wall('2026-12-21T09:31:00')))
    expect(readout().textContent).toContain('Bar21 Dec, 09:31')
    act(() => theChart().carry(wall('2026-12-21T09:32:00')))
    expect(readout().textContent).toContain('Bar21 Dec, 09:32')
    // Gone from the chart, it reads nothing, whatever slides.
    act(() => theChart().hover())
    act(() => theChart().carry(wall('2026-12-21T09:31:00')))
    expect(readout().textContent).toContain('Last bar')
  })

  it('lets go at Escape, then leaves Escape to what is around it', async () => {
    const user = userEvent.setup()
    render(<CandlestickChart data={DAY} />)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(readout().textContent).toContain('Bar')
    expect(fireEvent.keyDown(plot(), { key: 'Escape' })).toBe(false)
    expect(readout().textContent).toContain('Last bar')
    expect(theChart().crosshair).toBeNull()
    expect(fireEvent.keyDown(plot(), { key: 'Escape' })).toBe(true)
  })

  it('lets go once the focus leaves it', async () => {
    const user = userEvent.setup()
    render(
      <>
        <CandlestickChart data={DAY} />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    await user.tab()
    expect(readout().textContent).toContain('Last bar')
  })

  it('zooms by plus and minus, about the bar read, never to fewer than five bars', async () => {
    const user = userEvent.setup()
    render(<CandlestickChart data={minutes(40)} />)
    expect(theChart().logical).toEqual({ from: -0.5, to: 39.5 })
    await user.tab()
    await user.keyboard('{+}')
    expect(theChart().logical!.to - theChart().logical!.from).toBeCloseTo(40 * 0.8)
    await user.keyboard('{-}{-}')
    expect(theChart().logical!.to - theChart().logical!.from).toBeCloseTo(40 * 0.8 * 1.25 * 1.25)
    for (let press = 0; press < 20; press += 1) fireEvent.keyDown(plot(), { key: '+' })
    expect(theChart().logical!.to - theChart().logical!.from).toBeGreaterThanOrEqual(5)
  })

  it('keeps the bar the keys reach in view, its zoom kept', async () => {
    const user = userEvent.setup()
    render(<CandlestickChart data={minutes(40)} focus={{ from: at('2026-12-21T14:50:00Z'), to: at('2026-12-21T14:59:00Z') }} />)
    expect(theChart().logical).toEqual({ from: 20, to: 29 })
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(readout().textContent).toContain('21 Dec, 14:50')
    await user.keyboard('{Home}{ArrowLeft}')
    expect(readout().textContent).toContain('21 Dec, 14:49')
    expect(theChart().logical).toEqual({ from: 18.5, to: 27.5 })
  })

  it('gives a screen reader a table of the bars in view, the last hundred of them', () => {
    render(<CandlestickChart data={minutes(150)} />)
    const table = screen.getByRole('table', { name: 'Candlestick chart: the last 100 of the 150 bars in view' })
    expect(within(table).getAllByRole('row')).toHaveLength(101)
    expect(within(table).getAllByRole('rowheader')[99]).toHaveTextContent('21 Dec, 16:59')
  })

  it('leaves out a bar it cannot draw, and says so to its developer', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<CandlestickChart data={[...DAY, { t: '2026-12-21T14:35:00Z', open: 1, high: 0.5, low: 0.8, close: 1 }]} />)
    expect(seriesOf(theChart(), 'Candlestick')!.data).toHaveLength(5)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('a CandlestickChart was given bars it cannot draw'))
    warn.mockRestore()
  })

  it('draws the volume along the bottom of the prices, on a scale of its own, or none', () => {
    const { rerender } = render(<CandlestickChart data={DAY} />)
    const volume = seriesOf(theChart(), 'Histogram')!
    expect(volume.options.priceScaleId).toBe('volume')
    expect(volume.scaleOptions).toEqual({ scaleMargins: { top: 0.8, bottom: 0 } })
    expect(volume.data.map((point) => point.value)).toEqual([1200, 1500, 900, 700])
    expect((volume.options.priceFormat as { formatter: (value: number) => string }).formatter(12_000)).toBe('12k')
    // The prices keep above it: no candle over a bar of the volume.
    expect(seriesOf(theChart(), 'Candlestick')!.scaleOptions).toEqual({ scaleMargins: { top: 0.1, bottom: 0.25 } })

    rerender(<CandlestickChart data={DAY} showVolume={false} />)
    expect(seriesOf(theChart(), 'Histogram')).toBeUndefined()
    expect(seriesOf(theChart(), 'Candlestick')!.scaleOptions).toEqual({ scaleMargins: { top: 0.1, bottom: 0.1 } })
    expect(readout().textContent).not.toContain('Volume')
  })

  it('draws its lines over the prices: compared in their colours, a trend by its direction, a band dashed', () => {
    const points = (values: number[]) => values.map((value, index) => ({ t: at('2026-12-21T14:30:00Z') + index * 60_000, value }))
    render(
      <CandlestickChart
        data={DAY}
        lines={[
          { key: 'vwap', label: 'VWAP', points: points([100.2, 100.6, 100.8]) },
          { key: 'trend', label: 'Trend', kind: 'trend', points: points([100, 101, 100.5]) },
          { key: 'upper', label: 'Upper band', kind: 'band', points: points([102, 102.5, 102.4]) },
        ]}
      />,
    )
    const [vwap, trend, band] = allSeriesOf(theChart(), 'Line')
    expect(vwap.options.lineStyle).toBeUndefined()
    expect(band.options.lineStyle).toBe(2)
    const colours = trend.data.map((point) => point.color)
    expect(colours[0]).toBe(colours[1])
    expect(colours[2]).not.toBe(colours[1])
    act(() => theChart().hover(wall('2026-12-21T14:31:00')))
    expect(readout().textContent).toContain('VWAP100.60')
  })

  it('draws a line under the prices in a panel of its own, with its markers and its decimals', () => {
    render(
      <CandlestickChart
        data={DAY}
        pane={{
          label: 'Index',
          decimals: 1,
          points: DAY.map((bar, index) => ({ t: bar.t, value: 18_000 + index })),
          markers: [{ t: '2026-12-21T14:31:00Z', label: 'Crossed' }],
        }}
      />,
    )
    const index = seriesOf(theChart(), 'Line', 1)!
    expect(index.data).toHaveLength(5)
    expect(index.markers).toEqual([expect.objectContaining({ text: 'Crossed', time: wall('2026-12-21T14:31:00') })])
    expect((index.options.priceFormat as { formatter: (value: number) => string }).formatter(18_004)).toBe('18,004.0')
    expect(readout().textContent).toContain('Index18,004.0')
  })

  it('marks the line under range bars on the bar that ran then, where the line has a value', () => {
    const range = (seconds: number, to: number) => {
      const from = at('2026-12-21T14:30:00Z') + seconds * 1000
      return { t: from, open: 100, high: 101, low: 99, close: 100, period: { from, to: at('2026-12-21T14:30:00Z') + to * 1000 } }
    }
    const bars = [range(0, 40), range(40, 70), range(70, 200)]
    render(
      <CandlestickChart
        data={bars}
        markers={[{ t: '2026-12-21T14:30:39Z', label: 'Bought' }]}
        pane={{
          label: 'Index',
          points: bars.map((bar, index) => ({ t: bar.t, value: index === 1 ? null : 18_000 })),
          markers: [
            { t: '2026-12-21T14:30:39Z', label: 'Long' },
            { t: '2026-12-21T14:30:50Z', label: 'Unmarked' },
            { t: '2026-12-21T14:32:00Z', label: 'Short' },
          ],
        }}
      />,
    )
    const placed = (markers: { text?: unknown; time?: unknown }[]) => markers.map(({ text, time }) => [text, time])
    expect(placed(seriesOf(theChart(), 'Candlestick')!.markers)).toEqual([['Bought', wall('2026-12-21T14:30:00')]])
    expect(placed(seriesOf(theChart(), 'Line', 1)!.markers)).toEqual([
      ['Long', wall('2026-12-21T14:30:00')],
      ['Short', wall('2026-12-21T14:31:10')],
    ])
  })

  it('empties the prices before a second series joins them (Lightweight Charts 5.2.1)', () => {
    const { rerender } = render(<CandlestickChart data={DAY} showVolume={false} />)
    rerender(<CandlestickChart data={[...DAY]} showVolume={false} />)
    const chart = theChart()
    chart.calls.length = 0
    rerender(<CandlestickChart data={[...DAY]} showVolume={false} lines={[{ key: 'vwap', label: 'VWAP', points: [{ t: DAY[0].t, value: 100 }] }]} />)
    expect(chart.calls.slice(0, 2)).toEqual(['Candlestick data 0', 'add Line'])
    expect(seriesOf(chart, 'Candlestick')!.data).toHaveLength(5)
  })

  it('marks the bars it is told of, in their tones', () => {
    render(
      <CandlestickChart
        data={DAY}
        markers={[
          { t: '2026-12-21T14:31:20Z', label: 'Bought', position: 'below', shape: 'arrowUp', tone: 'success' },
          { t: '2026-12-21T14:34:00Z', label: 'Sold', price: 101.1, tone: 'danger' },
        ]}
      />,
    )
    const markers = seriesOf(theChart(), 'Candlestick')!.markers
    expect(markers.map(({ text, position, shape, time }) => ({ text, position, shape, time }))).toEqual([
      { text: 'Bought', position: 'belowBar', shape: 'arrowUp', time: wall('2026-12-21T14:31:00') },
      { text: 'Sold', position: 'atPriceTop', shape: 'circle', time: wall('2026-12-21T14:34:00') },
    ])
    expect(markers[0].color).not.toBe(markers[1].color)
  })

  it('draws the last bars as they move, and the readout with them', () => {
    const listeners = new Set<(bars: Candle[]) => void>()
    const live: CandleLive = {
      current: () => null,
      subscribe: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
    }
    const { unmount } = render(<CandlestickChart data={DAY} live={live} />)
    const candles = seriesOf(theChart(), 'Candlestick')!
    act(() => listeners.forEach((listener) => listener([{ t: '2026-12-21T14:34:00Z', open: 101, high: 101.2, low: 100, close: 100.6 }])))
    expect(candles.updates.at(-1)).toMatchObject({ close: 100.6 })
    expect(readout().textContent).toContain('100.60')
    act(() => listeners.forEach((listener) => listener([{ t: '2026-12-21T14:35:00Z', open: 100.6, high: 100.9, low: 100.5, close: 100.8 }])))
    expect(readout().textContent).toContain('21 Dec, 14:35')
    // One before the last drawn is refused by the library, and left to the next data.
    expect(() =>
      act(() => listeners.forEach((listener) => listener([{ t: '2026-12-21T14:30:00Z', open: 100, high: 101, low: 99, close: 100 }]))),
    ).not.toThrow()
    unmount()
    expect(listeners.size).toBe(0)
  })

  it('reads a bar that moves as it is now, under the pointer and by the keys, those opened or closed since the data among them', async () => {
    const user = userEvent.setup()
    const listeners = new Set<(bars: Candle[]) => void>()
    let moving: Candle[] | null = null
    const live: CandleLive = {
      current: () => moving,
      subscribe: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
    }
    const move = (bars: Candle[]) =>
      act(() => {
        moving = bars
        listeners.forEach((listener) => listener(bars))
      })
    const onRead = vi.fn()
    const { rerender } = render(<CandlestickChart data={DAY} live={live} onRead={onRead} />)
    // The data's last bar, moved since: read as it is now, not as the data has it.
    const closed: Candle = { t: '2026-12-21T14:34:00Z', open: 101, high: 101.2, low: 100, close: 100 }
    move([closed])
    act(() => theChart().hover(wall('2026-12-21T14:34:00')))
    expect(readout().textContent).toContain('CClose100.00')
    // The next one, opened under a pointer at rest: a bar like the others, its change since the one that moved before it.
    move([closed, { t: '2026-12-21T14:35:00Z', open: 100, high: 102, low: 100, close: 102 }])
    act(() => theChart().carry(wall('2026-12-21T14:35:00')))
    expect(readout().textContent).toContain('Bar21 Dec, 14:35')
    expect(readout().textContent).toContain('CClose102.00')
    expect(readout().textContent).toContain('+2.00%')
    expect(onRead).toHaveBeenLastCalledWith(at('2026-12-21T14:35:00Z'))
    act(() => theChart().hover())

    // The keys reach it too, and say it as it is; it goes on moving while it is read.
    await user.tab()
    await user.keyboard('{End}')
    expect(readout().textContent).toContain('Bar21 Dec, 14:35')
    expect(theChart().crosshair).toEqual({ price: 102, time: wall('2026-12-21T14:35:00') })
    move([closed, { t: '2026-12-21T14:35:00Z', open: 100, high: 102, low: 100, close: 101 }])
    expect(readout().textContent).toContain('CClose101.00')
    act(() => theChart().carry(wall('2026-12-21T14:34:00')))
    expect(theChart().crosshair).toEqual({ price: 101, time: wall('2026-12-21T14:35:00') })
    // Once closed, the channel says the next one alone: it stays, on the chart and under the keys, whatever else is drawn.
    move([{ t: '2026-12-21T14:36:00Z', open: 101, high: 101, low: 100, close: 100.5 }])
    rerender(<CandlestickChart data={DAY} live={live} onRead={onRead} lines={[{ key: 'vwap', label: 'VWAP', points: [{ t: DAY[0].t, value: 100 }] }]} />)
    expect(seriesOf(theChart(), 'Candlestick')!.data.slice(-3).map(({ close }) => close)).toEqual([100, 101, 100.5])
    expect(readout().textContent).toContain('Bar21 Dec, 14:35')
    expect(readout().textContent).toContain('CClose101.00')
    await user.keyboard('{ArrowRight}')
    expect(readout().textContent).toContain('Bar21 Dec, 14:36')
    expect(readout().textContent).toContain('\u22120.50%')
    await user.keyboard('{ArrowLeft}')
    // The data has it: it is still the one read.
    rerender(<CandlestickChart data={[...DAY.slice(0, -1), closed, { t: '2026-12-21T14:35:00Z', open: 100, high: 102, low: 100, close: 101 }]} live={live} onRead={onRead} />)
    expect(readout().textContent).toContain('Bar21 Dec, 14:35')
    await user.keyboard('{ArrowLeft}')
    expect(readout().textContent).toContain('Bar21 Dec, 14:34')
  })

  it('shows the period chosen above it, the whole of it by default', async () => {
    const user = userEvent.setup()
    const onRangeChange = vi.fn()
    const data = minutes(40)
    render(
      <CandlestickChart
        data={data}
        ranges={[
          { value: '15m', label: '15m', span: 15 * 60_000 },
          { value: 'all', label: 'All' },
        ]}
        onRangeChange={onRangeChange}
      />,
    )
    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked()
    expect(theChart().fits).toBe(1)
    await user.click(screen.getByRole('radio', { name: '15m' }))
    expect(onRangeChange).toHaveBeenCalledWith('15m')
    expect(theChart().range).toEqual({ from: (at('2026-12-21T15:09:00Z') - 15 * 60_000) / 1000, to: at('2026-12-21T15:09:00Z') / 1000 })
  })

  it('brings a new view whole into view, and keeps the zoom of a refresh', () => {
    const { rerender } = render(<CandlestickChart data={DAY} view="a" />)
    expect(theChart().fits).toBe(1)
    rerender(<CandlestickChart data={[...DAY, { t: '2026-12-21T14:35:00Z', open: 100, high: 100, low: 100, close: 100 }]} view="a" />)
    expect(theChart().fits).toBe(1)
    rerender(<CandlestickChart data={DAY} view="b" />)
    expect(theChart().fits).toBe(2)
  })

  it('frames the first bars of a view that had none', () => {
    const { rerender } = render(<CandlestickChart data={[]} />)
    expect(theChart().fits).toBe(0)
    rerender(<CandlestickChart data={DAY} />)
    expect(theChart().fits).toBe(1)
  })

  it('brings the moments asked for into view, on the wall clock of the time zone', () => {
    render(<CandlestickChart data={DAY} timeZone="America/New_York" focus={{ from: '2026-12-21T14:31:00Z', to: '2026-12-21T14:32:00Z' }} />)
    expect(theChart().range).toEqual({ from: wall('2026-12-21T09:31:00'), to: wall('2026-12-21T09:32:00') })
  })

  it('gives its picture, its markers on it', () => {
    const pictureRef = createRef<CandlePicture>()
    const { unmount } = render(<CandlestickChart data={DAY} pictureRef={pictureRef} />)
    expect(pictureRef.current?.()).toMatchObject({ width: 1200, height: 448 })
    expect(theChart().calls).toContain('screenshot with markers')
    unmount()
    expect(pictureRef.current).toBeNull()
  })

  it('says there are none until the first, one that moves before the data has any', () => {
    let tell: (bars: Candle[]) => void = () => {}
    const live: CandleLive = {
      current: () => null,
      subscribe: (listener) => {
        tell = listener
        return () => {}
      },
    }
    render(<CandlestickChart data={[]} live={live} />)
    expect(screen.getByText('No bars to show.')).toBeInTheDocument()
    act(() => tell([{ t: '2026-12-21T14:30:00Z', open: 100, high: 101, low: 99, close: 100.5 }]))
    expect(screen.queryByText('No bars to show.')).not.toBeInTheDocument()
    expect(readout().textContent).toContain('CClose100.50')
  })

  it('shows candles of a skeleton while the bars are on their way, and says when there are none', () => {
    const { rerender } = render(<CandlestickChart data={[]} loading />)
    expect(plot()).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('No bars to show.')).not.toBeInTheDocument()
    rerender(<CandlestickChart data={[]} />)
    expect(screen.getByText('No bars to show.')).toBeInTheDocument()
  })

  it("names the library's link in the interface's language", async () => {
    render(<CandlestickChart data={DAY} />)
    const link = document.createElement('a')
    link.href = 'https://www.tradingview.com/'
    link.title = 'Charting by TradingView'
    plot().append(link)
    await waitFor(() => expect(link).toHaveAccessibleName('TradingView, whose Lightweight Charts draw this chart'))
    expect(link).not.toHaveAttribute('title')
  })

  it("says more of a bar where it is told to, given the application's own bar", () => {
    // What the application knows of a bar comes back with it: no look-up of its own, no cast.
    const quoted = [
      { t: '2026-12-21T14:30:00Z', open: 100, high: 101, low: 99, close: 100, spread: 0.02 },
      { t: '2026-12-21T14:31:00Z' },
      { t: '2026-12-21T14:32:00Z', open: 100, high: 101, low: 99, close: 100, spread: 0.04 },
    ] satisfies ((Candle & { spread: number }) | CandleGap)[]
    render(<CandlestickChart<Candle & { spread: number }> data={quoted} details={(bar) => [{ label: 'Spread', value: String(bar.spread) }]} />)
    expect(readout().textContent).toContain('Spread0.04')
    expect(screen.getByRole('columnheader', { name: 'Details' })).toBeInTheDocument()
  })

  it('speaks French', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <CandlestickChart data={DAY} timeZone="America/New_York" />
      </IoitiProvider>,
    )
    const text = spaced(readout().textContent)
    expect(text).toContain('Dernière barre')
    expect(text).toContain('21 déc., 09:34')
    expect(text).toContain('101,20')
    expect(text).toContain('\u22120,79 %')
    expect(screen.getByRole('table', { name: 'Graphique en chandeliers\u00a0: les barres affichées' })).toBeInTheDocument()
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    await waitFor(() =>
      expect(spaced(said()?.textContent)).toBe('21 déc., 09:34 : ouverture 101,00, plus haut 101,20, plus bas 100,00, clôture 100,20, en baisse de 0,79 %'),
    )
  })

  it('is accessible, at rest and read by the keys', async () => {
    const user = userEvent.setup()
    const { container } = render(<CandlestickChart data={DAY} ranges={[{ value: 'all', label: 'All' }]} />)
    await expectAccessible(container)
    await user.tab()
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    await expectAccessible(container)
  })
})

describe('sent elsewhere, where it can be drawn on its way', () => {
  // What tells a browser from a test: the chart itself is moved by the page's frames.
  fakeAnimations()
  const bars = minutes(200)
  const moment = (index: number) => bars[index].t
  const steps = () => theChart().calls.filter((call) => call === 'logical range').length
  /**
   * At rest: frames of the page go by and nothing more is asked of the chart, which is written at each of them on its way.
   * Not the same twice over a time: a wait looks again at any change of the page, sooner than a slow machine's next frame.
   */
  const rest = async () => {
    let [calls, frames] = [-1, 0]
    const count = () => {
      frames++
      frame = requestAnimationFrame(count)
    }
    let frame = requestAnimationFrame(count)
    await waitFor(
      () => {
        const now = theChart().calls.length
        if (now !== calls) [calls, frames] = [now, 0]
        expect(frames).toBeGreaterThan(5)
      },
      { interval: 20, timeout: 3000 },
    )
    cancelAnimationFrame(frame)
  }

  it('glides to the moments asked for, then to the whole, each ended by the library’s own call', async () => {
    const { rerender } = render(<CandlestickChart data={bars} />)
    // As it first shows, at once.
    expect(theChart().fits).toBe(1)
    expect(steps()).toBe(0)
    rerender(<CandlestickChart data={bars} focus={{ from: moment(20), to: moment(40) }} />)
    expect(theChart().range).toBeNull()
    await waitFor(() => expect(theChart().range).toEqual({ from: wall('2026-12-21T14:50:00'), to: wall('2026-12-21T15:10:00') }))
    expect(steps()).toBeGreaterThan(5)
    rerender(<CandlestickChart data={bars} />)
    expect(theChart().fits).toBe(1)
    await waitFor(() => expect(theChart().fits).toBe(2))
  })

  it('is there at once for other bars, or where nothing is to move', async () => {
    const focus = { from: moment(20), to: moment(40) }
    const { rerender } = render(<CandlestickChart data={bars} view="AAA" />)
    rerender(<CandlestickChart data={minutes(120)} view="BBB" />)
    expect(theChart().fits).toBe(2)
    rerender(<CandlestickChart data={bars} view="AAA" animated={false} focus={focus} />)
    expect(theChart().range).not.toBeNull()
    rerender(
      <IoitiProvider reducedMotion="always">
        <CandlestickChart data={bars} view="AAA" />
      </IoitiProvider>,
    )
    expect(steps()).toBe(0)
  })

  it('is there at once for bars that hold none of those before, with no view told', async () => {
    const other = minutes(100).map((bar) => ({ ...bar, t: (bar.t as number) + 86_400_000 }))
    const { rerender } = render(<CandlestickChart data={bars} />)
    rerender(<CandlestickChart data={other} focus={{ from: other[10].t, to: other[30].t }} />)
    expect(theChart().range).not.toBeNull()
    expect(steps()).toBe(0)
  })

  it('goes nowhere once its bars are gone', async () => {
    const { rerender } = render(<CandlestickChart data={bars} />)
    rerender(<CandlestickChart data={bars} focus={{ from: moment(20), to: moment(40) }} />)
    await waitFor(() => expect(steps()).toBeGreaterThan(2))
    rerender(<CandlestickChart data={[]} focus={{ from: moment(20), to: moment(40) }} />)
    const calls = steps()
    await rest()
    expect(steps()).toBe(calls)
    expect(theChart().range).toBeNull()
  })

  it('goes to a bar just out of view at once, and to one far out of it by a glide, a key held at once', async () => {
    render(<CandlestickChart data={bars} />)
    theChart().logical = { from: 50, to: 150 }
    act(() => plot().focus())
    fireEvent.keyDown(plot(), { key: 'End' })
    const before = steps()
    const at = theChart().logical!
    fireEvent.keyDown(plot(), { key: 'ArrowRight' })
    expect(steps()).toBe(before + 1)
    expect(theChart().logical!.to - at.to).toBeCloseTo(1, 6)
    fireEvent.keyDown(plot(), { key: 'PageUp' })
    // Its first step, where it was: the rest on the page's frames.
    expect(theChart().logical!.to - at.to).toBeCloseTo(1, 6)
    await rest()
    expect(theChart().logical!.to - at.to).toBeCloseTo(11, 6)
    fireEvent.keyDown(plot(), { key: 'PageUp', repeat: true })
    expect(theChart().logical!.to - at.to).toBeGreaterThan(20)
  })

  it('counts a key pressed on its way from where it is going', async () => {
    render(<CandlestickChart data={bars} />)
    const whole = theChart().logical!
    const user = userEvent.setup()
    act(() => plot().focus())
    await user.keyboard('++')
    await rest()
    const now = theChart().logical!
    expect(now.to - now.from).toBeCloseTo((whole.to - whole.from) * 0.64, 6)
  })

  it('stays where it is under the hand', async () => {
    const { rerender } = render(<CandlestickChart data={bars} />)
    rerender(<CandlestickChart data={bars} focus={{ from: moment(20), to: moment(40) }} />)
    await waitFor(() => expect(steps()).toBeGreaterThan(3))
    fireEvent.pointerDown(plot())
    const held = theChart().logical
    await rest()
    expect(theChart().logical).toEqual(held)
    expect(theChart().range).toBeNull()
    fireEvent.pointerUp(window)
    rerender(<CandlestickChart data={bars} />)
    await waitFor(() => expect(theChart().fits).toBe(2))
  })

  it('draws a bar that opens where the others were, then slides them, and a second one on the way', async () => {
    let tell: Parameters<CandleLive['subscribe']>[0] = () => {}
    const live: CandleLive = {
      current: () => null,
      subscribe: (listener) => {
        tell = listener
        return () => {}
      },
    }
    render(<CandlestickChart data={bars.slice(0, 100)} live={live} />)
    const before = theChart().logical!
    act(() => tell([bars[100]]))
    // Where they were, at first.
    expect(theChart().logical).toEqual(before)
    await waitFor(() => expect(theChart().logical!.from).toBeGreaterThan(before.from + 0.2))
    act(() => tell([bars[101]]))
    await rest()
    expect(theChart().logical!.from).toBeCloseTo(before.from + 2, 6)
    expect(theChart().logical!.to).toBeCloseTo(before.to + 2, 6)
    // The last one moves: nothing slides.
    const calls = steps()
    act(() => tell([{ ...bars[101], close: 200 }]))
    expect(steps()).toBe(calls)
  })

  it('goes on to a trade as a bar comes', async () => {
    const focus = { from: moment(20), to: moment(40) }
    const { rerender } = render(<CandlestickChart data={bars.slice(0, 100)} />)
    rerender(<CandlestickChart data={bars.slice(0, 100)} focus={focus} />)
    await waitFor(() => expect(steps()).toBeGreaterThan(2))
    rerender(<CandlestickChart data={bars.slice(0, 101)} focus={focus} />)
    await waitFor(() => expect(theChart().range).not.toBeNull())
    await rest()
    expect(theChart().logical).toEqual({ from: 20, to: 40 })
  })
})
