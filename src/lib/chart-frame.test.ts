import { describe, expect, it } from 'vitest'

import {
  chartGlide,
  endInSight,
  lineOf,
  placeOn,
  sameFrame,
  scaleOver,
  shiftBetween,
  shownOver,
  strokeBack,
  strokePath,
  tenths,
  trendFrame,
  trendGlide,
} from './chart-frame.js'
import type { ChartFrame } from './chart-frame.js'
import { niceDomain } from './chart-scale.js'
import { monotonePath } from './dashboard-chart-utils.js'

type Values = [t: number, value: number | null][]

const WIDTH = 600
const HEIGHT = 200
const plot = { x: (place: number) => place * WIDTH, y: (place: number) => place * HEIGHT }
/** Drawn ten times larger, then measured as the plot is: what is written to a tenth of a pixel is then read to a hundredth. */
const LARGER = 10
const larger = { x: (place: number) => plot.x(place) * LARGER, y: (place: number) => plot.y(place) * LARGER }

/** A chart of one line at rest, as LineChart makes it: its window from its first moment to its last. */
function frameOf(values: Values, more: Partial<ChartFrame> = {}): ChartFrame {
  const parts: [number, number][][] = [[]]
  for (const [t, value] of values) {
    if (value === null) parts.push([])
    else parts[parts.length - 1].push([t, value])
  }
  const said = values.flatMap(([, value]) => (value === null ? [] : [value]))
  const domain = niceDomain(Math.min(...said), Math.max(...said), 4, false)
  const x = scaleOver(values[0][0], values[values.length - 1][0])
  const y = scaleOver(domain.max, domain.min)
  return {
    moments: values.map(([t]) => t),
    left: 40,
    x,
    y,
    base: 1,
    lines: { a: lineOf(parts.filter((part) => part.length > 0), x, y) },
    ...more,
  }
}

const steps = (from: ChartFrame, to: ChartFrame) => {
  const at = chartGlide(from, to)
  if (!at) throw new Error('drawn at once')
  return at
}

/** Where a drawing's line stands at each pixel of the plot, `null` where it has none: its path followed as a browser does. */
function drawnAt(frame: ChartFrame): (number | null)[] {
  const paths = frame.lines.a.flat().map((stroke) =>
    frame.gliding
      ? strokePath(stroke, frame, larger)
      : monotonePath(stroke.map((knot): [number, number] => [larger.x(knot.x), larger.y(knot.y)])),
  )
  const curves = paths.flatMap((d) => {
    const steps = (d.match(/[MC][^MC]*/g) ?? []).map((step) => step.slice(1).trim().split(/\s+/).map((number) => Number(number) / LARGER))
    return steps.slice(1).map((step, index) => [...steps[index].slice(-2), ...step])
  })
  return Array.from({ length: WIDTH / 5 - 1 }, (_, index) => {
    const x = (index + 1) * 5
    const curve = curves.find(([x0, , , , , , x1]) => x0 < x1 && x >= x0 && x <= x1)
    if (!curve) return null
    const [x0, y0, , y1, , y2, x3, y3] = curve
    const u = (x - x0) / (x3 - x0)
    return (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3
  })
}

/** Two drawings the same to a twentieth of a pixel, all along the plot. */
function expectSame(a: ChartFrame, b: ChartFrame) {
  const [one, other] = [drawnAt(a), drawnAt(b)]
  one.forEach((y, index) => {
    const x = (index + 1) * 5
    if (y === null || other[index] === null) expect([x, y], `at ${x} px`).toEqual([x, other[index]])
    else expect(Math.abs(y - other[index]), `at ${x} px: ${y} and ${other[index]}`).toBeLessThan(0.05)
  })
}

const WAVE: Values = Array.from({ length: 12 }, (_, index) => [index, 50 + 30 * Math.sin(index * 1.3) + index])
const after = (count: number): Values => Array.from({ length: count }, (_, index) => [12 + index, 90 - index * 25])
/** What a chart is given next, from the same twelve points. */
const NEXT: Record<string, Values> = {
  'a window that slides by one': [...WAVE.slice(1), ...after(1)],
  'a window that slides by four': [...WAVE.slice(4), ...after(4)],
  'one more point': [...WAVE, ...after(1)],
  'fewer points, its end shown closer': WAVE.slice(5),
  'fewer points, its start shown closer': WAVE.slice(0, 6),
  'points before the first': [[-2, 10], [-1, 44], ...WAVE],
  'other values': WAVE.map(([t, value]) => [t, 120 - value!]),
  'a larger scale': [...WAVE.slice(0, 11), [11, 4000]],
  'points left out between two': WAVE.filter(([t]) => t % 3 !== 1),
  'points put between two': WAVE.flatMap(([t, value]): Values => (t === 4 || t === 7 ? [[t, value], [t + 0.4, value! + 9]] : [[t, value]])),
  'a gap that came': [...WAVE.slice(1), [12, null], [13, 70], [14, 66]],
}

describe('a chart that glides to new data', () => {
  it.each(Object.entries(NEXT))('starts as it was drawn and ends as it will be, to the pixel: %s', (_, values) => {
    const [from, to] = [frameOf(WAVE), frameOf(values)]
    const at = steps(from, to)
    expectSame(at(0), from)
    expectSame(at(1), to)
  })

  it('starts and ends so with gaps, whichever part leaves, joins or stays', () => {
    const gaps: Values = WAVE.map(([t, value]) => [t, t === 2 || t === 7 ? null : value])
    const slid: Values = [...gaps.slice(3), ...after(3)]
    const at = steps(frameOf(gaps), frameOf(slid))
    expectSame(at(0), frameOf(gaps))
    expectSame(at(1), frameOf(slid))
    // The part that leaves is drawn by the first element of the line, a stroke of its own.
    expect(at(0.5).lines.a.map((part) => part.length)).toEqual([2, 1])
  })

  it('goes on from where it is when newer data comes on its way, time and again, and drags nothing along', () => {
    let from = frameOf(WAVE)
    let values = WAVE
    for (let round = 0; round < 30; round++) {
      values = [...values.slice(1), [values[values.length - 1][0] + 1, 50 + ((round * 37) % 60)]]
      const at = steps(from, frameOf(values))
      expectSame(at(0), from)
      expectSame(at(1), frameOf(values))
      from = at(0.4)
    }
    expect(from.lines.a.flat(2).length).toBeLessThan(WAVE.length + 12)
  })

  it('keeps every point in the plot on the way to a much larger scale', () => {
    const at = steps(frameOf(WAVE), frameOf(NEXT['a larger scale']))
    for (const progress of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      for (const y of drawnAt(at(progress))) expect(y === null || (y > -1 && y < HEIGHT + 1)).toBe(true)
    }
  })

  it('moves its ticks with its line, which passes under its window as it is: what comes and what goes in its true place', () => {
    const slid = NEXT['a window that slides by four']
    const at = steps(frameOf(WAVE), frameOf(slid))
    const values = new Map([...WAVE, ...slid])
    for (const progress of [0, 0.3, 0.8]) {
      const drawing = at(progress)
      const [stroke] = drawing.lines.a[0]
      expect(stroke.map((knot) => knot.at)).toEqual([...values.keys()])
      for (const knot of stroke) {
        expect(knot.x).toBeCloseTo(placeOn(drawing.x, knot.at), 9)
        expect(knot.y).toBeCloseTo(placeOn(drawing.y, values.get(knot.at)!), 9)
      }
    }
  })

  it('draws a line out of its end where it stopped before the edge, never beyond it at first', () => {
    // Two lines on the same moments: the second stopped at the eighth, and goes on.
    const both = (upTo: number): ChartFrame => {
      const all = frameOf(WAVE)
      return { ...all, lines: { ...all.lines, b: lineOf([WAVE.slice(0, upTo).map(([t, value]): [number, number] => [t, value! - 5])], all.x, all.y) } }
    }
    const at = steps(both(8), both(10))
    const end = both(8).lines.b[0][0][7]
    expect(at(0).lines.b[0][0].slice(-2).map((knot) => [knot.x, knot.y])).toEqual([[end.x, end.y], [end.x, end.y]])
    expect(at(1).lines.b[0][0].slice(-1)[0].x).toBeCloseTo(both(10).lines.b[0][0][9].x, 9)
  })

  it('draws a band back along the very edge it is drawn forward by', () => {
    const at = steps(frameOf(WAVE), frameOf(NEXT['other values']))(0.5)
    const [stroke] = at.lines.a[0]
    const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    const forward = numbers(strokePath(stroke, at, plot))
    const back = numbers(strokeBack(stroke, at, plot))
    const points = (all: number[]) => all.flatMap((_, index) => (index % 2 ? [] : [`${all[index]} ${all[index + 1]}`]))
    expect(points(back)).toEqual(points(forward).reverse())
  })
})

describe('a line written on its way', () => {
  it('has its lengths to a tenth of a pixel', () => {
    expect([0, 0.04, 0.05, 1, 12.34, 99.96, 640.25, -0.04, -0.3, -12.96].map(tenths)).toEqual([
      '0.0', '0.0', '0.1', '1.0', '12.3', '100.0', '640.3', '0.0', '-0.3', '-13.0',
    ])
  })

  it('goes straight between points that touch, as near as two pixels', () => {
    const near = frameOf([[0, 10], [1, 30], [2, 20], [600, 40]])
    const [stroke] = near.lines.a[0]
    expect(strokePath(stroke, near, plot).replace(/[^A-Z]/g, '')).toBe('MLLC')
    expect(strokeBack(stroke, near, plot).replace(/[^A-Z]/g, '')).toBe('LCLL')
  })
})

describe('a chart drawn at once', () => {
  it('is another one: more than half of its moments were not there, or none of its lines', () => {
    const from = frameOf(WAVE)
    expect(chartGlide(from, frameOf([...WAVE.slice(7), ...after(6)]))).toBeNull()
    expect(chartGlide(from, frameOf([...WAVE.slice(6), ...after(6)]))).not.toBeNull()
    expect(chartGlide(from, { ...from, lines: { b: from.lines.a } })).toBeNull()
  })

  it('has a single moment, before or after', () => {
    const one: Values = [[0, 4]]
    expect(chartGlide(frameOf(one), frameOf([[0, 4], [1, 6]]))).toBeNull()
    expect(chartGlide(frameOf([[0, 4], [1, 6]]), frameOf(one))).toBeNull()
  })
})

describe('the same chart drawn again', () => {
  it('is told by what it draws, not by the arrays it is given', () => {
    expect(sameFrame(frameOf(WAVE), frameOf(WAVE.map(([t, value]) => [t, value])))).toBe(true)
    for (const values of Object.values(NEXT)) expect(sameFrame(frameOf(WAVE), frameOf(values))).toBe(false)
    expect(sameFrame(frameOf(WAVE), { ...frameOf(WAVE), left: 48 })).toBe(false)
  })
})

describe('a chart led by hand', () => {
  /** The drawing React has while the window goes from 2 to 5, its scales fitted there. */
  const near = (from: number, to: number): ChartFrame => {
    const had = frameOf(WAVE)
    const x = scaleOver(from, to)
    return { ...had, x, lines: { a: lineOf([WAVE.filter(([, value]) => value !== null) as [number, number][]], x, had.y) } }
  }

  it('is drawn over the very stretch the hand has, wherever it was rendered, its line as it is there', () => {
    const held = shownOver(near(2, 5), 3.4, 7.9)
    expect(held.x).toEqual(scaleOver(3.4, 7.9))
    expectSame(held, shownOver(near(3, 9), 3.4, 7.9))
    expect(held).toMatchObject({ gliding: true, cut: true })
  })

  it('writes what is in sight, and one point beyond each edge', () => {
    const [stroke] = shownOver(near(2, 5), 3.4, 7.9).lines.a[0]
    expect(stroke.map((knot) => knot.at)).toEqual([3, 4, 5, 6, 7, 8])
    const [touching] = shownOver(near(2, 5), 3, 8).lines.a[0]
    expect(touching.map((knot) => knot.at)).toEqual([3, 4, 5, 6, 7, 8])
    // A part all beyond an edge keeps one point there: its element stays.
    const apart = { ...near(0, 11), lines: { a: lineOf([[[0, 1], [1, 2]], [[8, 1], [9, 2]]], scaleOver(0, 11), scaleOver(3, 0)) } }
    expect(shownOver(apart, 4, 6).lines.a.map((part) => part[0].map((knot) => knot.at))).toEqual([[1], [8]])
  })

  it('is as it was where the hand asks for what it does not have', () => {
    const frame = frameOf(WAVE)
    expect(shownOver(frame, -5, 40).x).toEqual(scaleOver(0, 11))
    expect(shownOver(frame, 20, 40)).toBe(frame)
    const one = frameOf([[5, 1]])
    expect(shownOver(one, 0, 10)).toBe(one)
  })

  it('is where React has it, for sure, once its window and its scale are', () => {
    const rest = near(3, 9)
    expect(sameFrame(shownOver(near(2, 5), 3, 9), rest)).toBe(true)
    expect(sameFrame(shownOver(near(2, 5), 3, 9.1), rest)).toBe(false)
    const y = scaleOver(rest.y.low + 10, rest.y.high)
    expect(sameFrame({ ...shownOver(near(2, 5), 3, 9), y }, rest)).toBe(false)
  })
})

describe('a trend, values without moments', () => {
  const trend = (values: number[]) => trendFrame(values, scaleOver(100, 0), 1)

  it('finds how far its window has moved on', () => {
    const values = [10, 40, 20, 50, 30]
    expect(shiftBetween(values, values)).toBe(0)
    // One more, one gone; its last value alone changed; a longer window that keeps its start; the last three alone.
    expect(shiftBetween(values, [...values.slice(1), 60])).toBe(1)
    expect(shiftBetween(values, [10, 40, 20, 50, 35])).toBe(0)
    expect(shiftBetween(values, [...values, 60])).toBe(0)
    expect(shiftBetween(values, [20, 50, 30])).toBe(2)
    // The least it can have moved, where its values are all the same.
    expect(shiftBetween([5, 5, 5], [5, 5, 5])).toBe(0)
  })

  it('takes another trend for another, not for one that has moved on', () => {
    expect(shiftBetween([10, 40, 20, 50, 30], [11, 41, 21, 51, 31])).toBeNull()
    expect(shiftBetween([10, 40], [40, 1, 2, 3])).toBeNull()
    expect(shiftBetween([], [1, 2])).toBeNull()
    expect(trendGlide(trend([10, 40, 20]), trend([1, 2, 3]))).toBeNull()
  })

  it('moves along from the old line to the new one, its end in sight all the way', () => {
    const [from, to] = [trend([10, 40, 20, 50, 30]), trend([40, 20, 50, 30, 90])]
    const step = trendGlide(from, to)!
    const heights = [0, 0.25, 0.5, 0.75, 1].map((progress) => endInSight(step(progress), 'trend'))
    expect(heights.map(({ x }) => Math.round(x * 1000) / 1000)).toEqual([1, 1, 1, 1, 1])
    expect(heights[0].y).toBeCloseTo(0.7, 9)
    expect(heights[4].y).toBeCloseTo(0.1, 9)
    expect(heights.map(({ y }) => y)).toEqual([...heights.map(({ y }) => y)].sort((a, b) => b - a))
  })

  it('goes on from where it is as another value comes meanwhile', () => {
    const half = trendGlide(trend([10, 40, 20, 50, 30]), trend([40, 20, 50, 30, 90]))!(0.5)
    const next = trendGlide(half, trend([20, 50, 30, 90, 60]))!(0)
    expect(endInSight(next, 'trend').y).toBeCloseTo(endInSight(half, 'trend').y, 9)
    const drawn = (frame: ReturnType<typeof trend>) => frame.lines.trend.flat(2).filter((knot) => knot.x > 0 && knot.x < 1).map((knot) => [knot.x, knot.y])
    expect(drawn(next)).toEqual(drawn(half))
  })
})
