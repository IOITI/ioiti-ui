import { describe, expect, it } from 'vitest'

import { atOrBefore, barFrom, chartTime, decimalsOf, lineOf, placeMarkers, prepare, stepOf, trendOf, zoneOffsetSeconds } from './bars.js'

const at = (iso: string) => new Date(iso).getTime()
/** A wall clock's moment as the chart is given it: seconds, as if it were UTC's. */
const wall = (iso: string) => Date.UTC(...(iso.match(/\d+/g)!.map(Number).map((n, i) => (i === 1 ? n - 1 : n)) as [number, number])) / 1000

describe("a time zone's wall clock", () => {
  it('is UTC as it is', () => {
    expect(chartTime(at('2026-12-21T14:30:00Z'), 'UTC')).toBe(wall('2026-12-21T14:30:00'))
  })

  it("is the market's, in winter and in summer", () => {
    expect(chartTime(at('2026-12-21T14:30:00Z'), 'America/New_York')).toBe(wall('2026-12-21T09:30:00'))
    expect(chartTime(at('2026-07-01T13:30:00Z'), 'America/New_York')).toBe(wall('2026-07-01T09:30:00'))
    expect(chartTime(at('2026-07-01T10:00:00Z'), 'Europe/Paris')).toBe(wall('2026-07-01T12:00:00'))
    expect(zoneOffsetSeconds(at('2026-12-21T00:00:00Z') / 1000, 'Europe/Paris')).toBe(3600)
  })

  it('drops a second the bar it lands on', () => {
    expect(chartTime(at('2026-12-21T14:30:59.900Z'), 'UTC')).toBe(wall('2026-12-21T14:30:59'))
  })
})

describe('what a chart is given, prepared', () => {
  const bar = (t: string, close = 10, extra: Record<string, unknown> = {}) => ({ t, open: 10, high: 12, low: 9, close, ...extra })

  it('sorts the bars, keeps the last given of a moment, and the gaps as moments with nothing', () => {
    const { bars, points, dropped } = prepare(
      [bar('2026-12-21T14:32:00Z'), bar('2026-12-21T14:30:00Z', 10), { t: '2026-12-21T14:31:00Z' }, bar('2026-12-21T14:30:00Z', 11)],
      'UTC',
    )
    expect(dropped).toBe(0)
    expect(bars.map((each) => each.close)).toEqual([11, 10])
    expect(points).toEqual([
      { time: wall('2026-12-21T14:30:00'), open: 10, high: 12, low: 9, close: 11 },
      { time: wall('2026-12-21T14:31:00') },
      { time: wall('2026-12-21T14:32:00'), open: 10, high: 12, low: 9, close: 10 },
    ])
  })

  it('leaves out, and counts, a bar it cannot draw', () => {
    const { bars, dropped } = prepare(
      [
        bar('2026-12-21T14:30:00Z'),
        bar('not a moment'),
        { t: '2026-12-21T14:31:00Z', open: 10, high: 9, low: 8, close: 9.5 },
        { t: '2026-12-21T14:32:00Z', open: 10, high: 12, low: 9, close: Number.NaN },
      ],
      'UTC',
    )
    expect(bars).toHaveLength(1)
    expect(dropped).toBe(3)
  })

  it('keeps a volume that is a count, and none for one that is not', () => {
    const { bars } = prepare([bar('2026-12-21T14:30:00Z', 10, { volume: 1200 }), bar('2026-12-21T14:31:00Z', 10, { volume: -1 })], 'UTC')
    expect(bars.map((each) => each.volume)).toEqual([1200, null])
  })

  it('leaves out the second of the hour the clocks go back over', () => {
    // 02:30 in Paris, summer time, then again an hour later, winter time.
    const { bars } = prepare([bar('2026-10-25T00:30:00Z', 10), bar('2026-10-25T01:30:00Z', 11), bar('2026-10-25T02:30:00Z', 12)], 'Europe/Paris')
    expect(bars.map((each) => each.close)).toEqual([10, 12])
    expect(bars[1].time).toBe(wall('2026-10-25T03:30:00'))
  })

  it('keeps each moment it draws, in milliseconds', () => {
    const { moments } = prepare([bar('2026-12-21T14:30:00Z'), { t: '2026-12-21T14:31:00Z' }], 'America/New_York')
    expect(moments.get(wall('2026-12-21T09:30:00'))).toBe(at('2026-12-21T14:30:00Z'))
    expect(moments.get(wall('2026-12-21T09:31:00'))).toBe(at('2026-12-21T14:31:00Z'))
  })

  it('takes a bar given alone, as it moves', () => {
    expect(barFrom(bar('2026-12-21T14:30:00Z', 11), 'UTC')).toMatchObject({ time: wall('2026-12-21T14:30:00'), close: 11 })
    expect(barFrom({ t: '2026-12-21T14:30:00Z', open: 1, high: 0, low: 0, close: 1 }, 'UTC')).toBeNull()
  })
})

describe('the lines over the prices', () => {
  it('are in order, shifted, a null a gap', () => {
    expect(
      lineOf(
        [
          { t: '2026-12-21T14:31:00Z', value: null },
          { t: '2026-12-21T14:30:00Z', value: 5 },
        ],
        'UTC',
      ),
    ).toEqual([{ time: wall('2026-12-21T14:30:00'), value: 5 }, { time: wall('2026-12-21T14:31:00') }])
  })

  it('colours a trend by its direction since the value before', () => {
    const coloured = trendOf(
      [
        { time: 1, value: 5 },
        { time: 2, value: 6 },
        { time: 3 },
        { time: 4, value: 4 },
      ],
      'up',
      'down',
    )
    expect(coloured).toEqual([{ time: 1, value: 5, color: 'up' }, { time: 2, value: 6, color: 'up' }, { time: 3 }, { time: 4, value: 4, color: 'down' }])
  })
})

describe('the markers', () => {
  const times = [60, 120, 180]

  it('fall on the bar they are in, in order', () => {
    const placed = placeMarkers(
      [
        { t: 150_000, label: 'Sold', position: 'above', tone: 'danger', shape: 'arrowDown' },
        { t: 60_000, label: 'Bought', position: 'below', tone: 'success', shape: 'arrowUp' },
      ],
      times,
      'UTC',
    )
    expect(placed.map((marker) => [marker.time, marker.text, marker.position, marker.tone])).toEqual([
      [60, 'Bought', 'belowBar', 'success'],
      [120, 'Sold', 'aboveBar', 'danger'],
    ])
  })

  it('stand at their price where they have one', () => {
    expect(placeMarkers([{ t: 60_000, price: 10.5 }], times, 'UTC')[0]).toMatchObject({ position: 'atPriceTop', price: 10.5 })
    expect(placeMarkers([{ t: 60_000, price: 10.5, position: 'below' }], times, 'UTC')[0]).toMatchObject({ position: 'atPriceBottom' })
  })

  it("mark nothing before the first bar, or a bar's length after the last", () => {
    expect(placeMarkers([{ t: 30_000 }, { t: 240_000 }, { t: 239_000 }], times, 'UTC').map((marker) => marker.time)).toEqual([180])
    expect(placeMarkers([{ t: 60_000 }], [], 'UTC')).toEqual([])
  })
})

describe('the figures read from the bars', () => {
  it('give the decimals of their prices, from 2 to 5', () => {
    const of = (...closes: number[]) => decimalsOf(prepare(closes.map((close, index) => ({ t: index * 60_000, open: close, high: close, low: close, close })), 'UTC').bars)
    expect(of(21_450, 21_460.5)).toBe(2)
    expect(of(1.0845, 1.08462)).toBe(5)
    expect(of(0.1234567)).toBe(5)
  })

  it('give the length of a bar, and the bar at or before a moment', () => {
    expect(stepOf([0, 60, 180])).toBe(60)
    expect(stepOf([0])).toBe(Number.POSITIVE_INFINITY)
    expect(atOrBefore([0, 60, 180], 59)).toBe(0)
    expect(atOrBefore([0, 60, 180], 180)).toBe(2)
    expect(atOrBefore([0, 60, 180], -1)).toBe(-1)
  })
})
