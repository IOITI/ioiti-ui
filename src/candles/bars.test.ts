import { describe, expect, it } from 'vitest'

import { atOrBefore, barFrom, chartTime, decimalsOf, drawnBars, extremesOf, heldBy, lineOf, placeAmong, placeMarkers, placeOnBars, prepare, sampleOf, stepOf, trendOf, zoneOffsetSeconds } from './bars.js'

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

  it('keeps when a bar says it began and ended, on the same clock, and which bars follow at once', () => {
    const range = (t: string, from: string, to: string) => bar(t, 10, { period: { from, to } })
    const { bars } = prepare(
      [
        range('2026-12-21T14:30:10Z', '2026-12-21T14:30:10Z', '2026-12-21T14:30:20Z'),
        // Begun in the same ten seconds: a place of its own on the axis, a second on.
        range('2026-12-21T14:30:11Z', '2026-12-21T14:30:10Z', '2026-12-21T14:31:00Z'),
        { t: '2026-12-21T14:59:59Z' },
        range('2026-12-21T15:00:00Z', '2026-12-21T15:00:00Z', '2026-12-21T15:00:30Z'),
        // An end before its start is no period.
        range('2026-12-21T15:01:00Z', '2026-12-21T15:01:00Z', '2026-12-21T15:00:30Z'),
      ],
      'America/New_York',
    )
    expect(bars.map((each) => each.period)).toEqual([
      { from: wall('2026-12-21T09:30:10'), to: wall('2026-12-21T09:30:20') },
      { from: wall('2026-12-21T09:30:10'), to: wall('2026-12-21T09:31:00') },
      { from: wall('2026-12-21T10:00:00'), to: wall('2026-12-21T10:00:30') },
      null,
    ])
    expect(bars.map((each) => each.followed)).toEqual([true, false, true, false])
  })

  it('takes a bar given alone, as it moves', () => {
    expect(barFrom(bar('2026-12-21T14:30:00Z', 11), 'UTC')).toMatchObject({ time: wall('2026-12-21T14:30:00'), close: 11 })
    expect(barFrom({ t: '2026-12-21T14:30:00Z', open: 1, high: 0, low: 0, close: 1 }, 'UTC')).toBeNull()
  })
})

describe('the bars drawn, while some move', () => {
  const candle = (t: string, close: number) => ({ t, open: 100, high: 110, low: 90, close })
  const drawnOf = (data: Parameters<typeof prepare>[0], moving?: Parameters<typeof drawnBars>[3]) => {
    const { bars, points } = prepare(data, 'UTC')
    return drawnBars(bars, points.at(-1)?.time ?? Number.NEGATIVE_INFINITY, 'UTC', moving)
  }
  const DATA = [candle('2026-12-21T14:30:00Z', 101), candle('2026-12-21T14:31:00Z', 102)]
  const closes = (bars: readonly { close: number }[]) => bars.map((bar) => bar.close)

  it("are the data's, then its last over again, and those opened after it", () => {
    const drawn = drawnOf(DATA)
    expect(closes(drawn.all())).toEqual([101, 102])
    expect(drawn.moved()).toEqual([])
    expect(closes(drawn.move([candle('2026-12-21T14:31:00Z', 103), candle('2026-12-21T14:32:00Z', 104)]))).toEqual([103, 104])
    expect(closes(drawn.all())).toEqual([101, 103, 104])
    expect(closes(drawnOf(DATA, [candle('2026-12-21T14:31:00Z', 103)]).all())).toEqual([101, 103])
  })

  it('keep one that closed as it was last drawn, once those moving are others', () => {
    const drawn = drawnOf(DATA)
    drawn.move([candle('2026-12-21T14:32:00Z', 104)])
    drawn.move([candle('2026-12-21T14:32:00Z', 105), candle('2026-12-21T14:33:00Z', 106)])
    // One before the last drawn is refused by the library: left for the next data.
    expect(closes(drawn.move([candle('2026-12-21T14:32:00Z', 1), candle('2026-12-21T14:33:00Z', 107)]))).toEqual([107])
    drawn.move([candle('2026-12-21T14:34:00Z', 108)])
    expect(closes(drawn.all())).toEqual([101, 102, 105, 107, 108])
    expect(closes(drawn.moved())).toEqual([105, 107, 108])
    expect(drawn.at(Date.UTC(2026, 11, 21, 14, 32) / 1000)?.close).toBe(105)
    expect(drawn.at(Date.UTC(2026, 11, 21, 14, 35) / 1000)).toBeUndefined()
  })

  it('leave out one before the last moment of the data, a gap among them, and one that cannot be drawn', () => {
    expect(drawnOf(DATA).move([candle('2026-12-21T14:30:00Z', 109), { ...candle('2026-12-21T14:32:00Z', 104), high: 1 }])).toEqual([])
    const paused = drawnOf([DATA[0], { t: '2026-12-21T14:32:00Z' }])
    expect(paused.move([candle('2026-12-21T14:31:00Z', 102)])).toEqual([])
    expect(closes(paused.move([candle('2026-12-21T14:32:00Z', 102)]))).toEqual([102])
    expect(closes(paused.all())).toEqual([101, 102])
  })

  it('stand alone where the data has none yet, and tell of each move', () => {
    const drawn = drawnOf([])
    let told = 0
    const stop = drawn.subscribe(() => (told += 1))
    drawn.move([candle('2026-12-21T14:30:00Z', 101)])
    drawn.move([])
    expect(closes(drawn.all())).toEqual([101])
    expect(told).toBe(1)
    stop()
    drawn.move([candle('2026-12-21T14:30:00Z', 102)])
    expect(told).toBe(1)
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
  const onMinutes = placeAmong([60, 120, 180])

  it('fall on the bar they are in, in order', () => {
    const placed = placeMarkers(
      [
        { t: 150_000, label: 'Sold', position: 'above', tone: 'danger', shape: 'arrowDown' },
        { t: 60_000, label: 'Bought', position: 'below', tone: 'success', shape: 'arrowUp' },
      ],
      onMinutes,
      'UTC',
    )
    expect(placed.map((marker) => [marker.time, marker.text, marker.position, marker.tone])).toEqual([
      [60, 'Bought', 'belowBar', 'success'],
      [120, 'Sold', 'aboveBar', 'danger'],
    ])
  })

  it('stand at their price where they have one', () => {
    expect(placeMarkers([{ t: 60_000, price: 10.5 }], onMinutes, 'UTC')[0]).toMatchObject({ position: 'atPriceTop', price: 10.5 })
    expect(placeMarkers([{ t: 60_000, price: 10.5, position: 'below' }], onMinutes, 'UTC')[0]).toMatchObject({ position: 'atPriceBottom' })
  })

  it("mark nothing before the first bar, or a bar's length after the last", () => {
    expect(placeMarkers([{ t: 30_000 }, { t: 240_000 }, { t: 239_000 }], onMinutes, 'UTC').map((marker) => marker.time)).toEqual([180])
    expect(placeMarkers([{ t: 60_000 }], placeAmong([]), 'UTC')).toEqual([])
  })

  it('fall, among bars that say when they began and ended, on the one that ran then', () => {
    // Seconds: three range bars, the second begun as the first ended, the third in the same ten seconds as the second
    // (its place a second on); a pause; one more, in progress.
    const range = (t: number, from: number, to: number) => ({ t: t * 1000, open: 1, high: 1, low: 1, close: 1, period: { from: from * 1000, to: to * 1000 } })
    const place = placeOnBars(prepare([range(100, 100, 120), range(120, 120, 130), range(121, 120, 180), { t: 999_000 }, range(1000, 1000, 1010)], 'UTC').bars)
    expect(place(99)).toBeNull()
    expect(place(103)).toBe(100)
    expect(place(119)).toBe(100)
    // The last begun by then.
    expect(place(120)).toBe(121)
    expect(place(170)).toBe(121)
    // In the pause, and past the end of the last: on none.
    expect(place(180)).toBeNull()
    expect(place(500)).toBeNull()
    expect(place(1009)).toBe(1000)
    expect(place(1010)).toBeNull()
  })

  it('fall on the bar before, between two range bars that follow at once', () => {
    const range = (t: number, from: number, to: number) => ({ t: t * 1000, open: 1, high: 1, low: 1, close: 1, period: { from: from * 1000, to: to * 1000 } })
    // Nothing came for twenty seconds: no pause, since no gap was given.
    const place = placeOnBars(prepare([range(100, 100, 120), range(140, 140, 150)], 'UTC').bars)
    expect(place(130)).toBe(100)
  })
})

describe('what a bar holds', () => {
  const MINUTE = 60_000
  const bar = (t: number, period?: { from: number; to: number }) => ({ t, open: 1, high: 1, low: 1, close: 1, ...(period && { period }) })
  const heldIn = (given: ReturnType<typeof bar>[], timeZone = 'UTC') => {
    const { bars } = prepare(given, timeZone)
    return bars.map((each) => heldBy(bars, each, stepOf(bars.map(({ time }) => time))))
  }

  it('is one step, and a pause after it is nobody’s', () => {
    expect(heldIn([bar(0), bar(MINUTE), bar(5 * MINUTE)])).toEqual([
      { from: 0, to: MINUTE },
      { from: MINUTE, to: 2 * MINUTE },
      { from: 5 * MINUTE, to: 6 * MINUTE },
    ])
    expect(heldIn([bar(MINUTE)])).toEqual([{ from: MINUTE, to: MINUTE }])
  })

  it('is told on the page’s clock, not the chart’s: a day in New York is not UTC’s', () => {
    const day = Date.UTC(2026, 6, 1, 4)
    expect(heldIn([bar(day), bar(day + 1440 * MINUTE)], 'America/New_York')[0]).toEqual({ from: day, to: day + 1440 * MINUTE })
  })

  it('is its own period, where it says it, to the next one that follows it at once', () => {
    const range = (from: number, to: number) => bar(from, { from, to })
    expect(heldIn([range(100_000, 120_000), range(140_000, 150_000)])).toEqual([
      { from: 100_000, to: 140_000 },
      { from: 140_000, to: 150_000 },
    ])
  })
})

describe('the figures read from the bars', () => {
  it('give the decimals of their prices, from 2 to 5', () => {
    const of = (...closes: number[]) => decimalsOf(prepare(closes.map((close, index) => ({ t: index * 60_000, open: close, high: close, low: close, close })), 'UTC').bars)
    expect(of(21_450, 21_460.5)).toBe(2)
    expect(of(1.0845, 1.08462)).toBe(5)
    expect(of(0.1234567)).toBe(5)
  })

  it('are sampled: some along the way, the last, and the bars that stand out', () => {
    const bars = (count: number, apart: Record<number, Record<string, number>> = {}) =>
      prepare(
        Array.from({ length: count }, (_, index) => ({ t: index * 60_000, open: 10, high: 11, low: 9, close: 10, volume: 5, ...apart[index] })),
        'UTC',
      ).bars
    expect(sampleOf([])).toEqual([])
    expect(sampleOf(bars(3))).toEqual([0, 1, 2])
    const sample = sampleOf(bars(1000, { 501: { high: 90 }, 502: { low: 1 }, 503: { volume: 1e6 }, 777: { open: 10, high: 50, close: 50 } }))
    expect(sample).toEqual(expect.arrayContaining([0, 25, 975, 501, 502, 503, 777, 999]))
    expect(sample.length).toBeLessThanOrEqual(45)
  })

  it('give the lowest and the highest of a line, wherever it holds them', () => {
    const line = new Map([
      [60, 12.5],
      [120, 1240],
      [180, -3],
    ])
    expect(extremesOf(line)).toEqual([-3, 1240])
    expect(extremesOf(new Map([[60, 4]]))).toEqual([4, 4])
    expect(extremesOf(new Map())).toEqual([])
  })

  it('give the length of a bar, and the bar at or before a moment', () => {
    expect(stepOf([0, 60, 180])).toBe(60)
    expect(stepOf([0])).toBe(Number.POSITIVE_INFINITY)
    expect(atOrBefore([0, 60, 180], 59)).toBe(0)
    expect(atOrBefore([0, 60, 180], 180)).toBe(2)
    expect(atOrBefore([0, 60, 180], -1)).toBe(-1)
  })
})
