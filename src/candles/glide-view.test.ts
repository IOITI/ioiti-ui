import { describe, expect, it, vi } from 'vitest'

import { glidingView, spanIn, spansBetween, timesOf, viewBetween } from './glide-view.js'
import type { View } from './glide-view.js'

const steps = Array.from({ length: 21 }, (_, step) => step / 20)
const widthOf = ({ from, to }: View) => to - from + 1

describe('the way from a view to another', () => {
  const ways: [name: string, from: View, to: View][] = [
    ['into a part of it', { from: 0, to: 501 }, { from: 60, to: 90 }],
    ['out of it', { from: 60, to: 90 }, { from: 0, to: 501 }],
    ['a little further', { from: 20, to: 60 }, { from: 25, to: 65 }],
    ['far away', { from: 60, to: 90 }, { from: 380, to: 410 }],
    ['far back, wider', { from: 380, to: 410 }, { from: 20, to: 120 }],
  ]
  it.each(ways)('starts where it was and ends where it goes, %s', (_, from, to) => {
    const at = viewBetween(from, to)
    // As they were given: a rounding would count one bar more, and the scale would jump at the end.
    expect(at(0)).toEqual(from)
    expect(at(1)).toEqual(to)
    for (const step of steps) expect(widthOf(at(step))).toBeGreaterThan(1)
  })

  it('zooms by the same factor at each step, about the bar that stays in its place', () => {
    const at = viewBetween({ from: 0, to: 499 }, { from: 100, to: 149 })
    const widths = steps.map((step) => widthOf(at(step)))
    for (let step = 2; step < widths.length; step++) expect(widths[step] / widths[step - 1]).toBeCloseTo(widths[1] / widths[0], 6)
    // The one whose share of the view is the same at both ends.
    const still = (view: View) => (111 - view.from) / widthOf(view)
    for (const step of steps) expect(still(at(step))).toBeCloseTo(still(at(0)), 2)
  })

  it('steps back to where it can be seen going, when nothing of the one is in the other', () => {
    const at = viewBetween({ from: 60, to: 90 }, { from: 380, to: 410 })
    expect(Math.max(...steps.map((step) => widthOf(at(step))))).toBeGreaterThan(150)
    // Not where they share bars.
    const near = viewBetween({ from: 60, to: 90 }, { from: 70, to: 100 })
    for (const step of steps) expect(widthOf(near(step))).toBeCloseTo(31, 6)
  })
})

describe('what a scale goes from and to in a view', () => {
  const candles = [
    { time: 10, low: 1, high: 4 },
    { time: 20, low: 2, high: 9 },
    { time: 30 },
    { time: 40, low: 3, high: 5 },
  ]
  const line = [{ time: 20, value: 0 }, { time: 25, value: 20 }, { time: 40, value: 6 }]

  it('counts the points in time of every series, once each', () => {
    expect(timesOf([candles, line])).toEqual([10, 20, 25, 30, 40])
  })

  it('holds the bars and the lines on it, those it cuts included, and no gap', () => {
    const times = timesOf([candles, line])
    expect(spanIn([candles, line], times, { from: 0, to: 4 })).toEqual({ min: 0, max: 20 })
    expect(spanIn([candles], times, { from: -3, to: 0.2 })).toEqual({ min: 1, max: 9 })
    expect(spanIn([candles], times, { from: 3.5, to: 9 })).toEqual({ min: 3, max: 5 })
    expect(spanIn([candles], times, { from: 3, to: 3 })).toBeNull()
    expect(spanIn([candles], times, { from: 12, to: 14 })).toBeNull()
    expect(spanIn([], [], { from: 0, to: 1 })).toBeNull()
  })
})

describe('the scales along the way', () => {
  // A line that goes up by one a bar: a scale goes from the first bar in view to the last.
  const spansOf = (view: View) => ({ prices: { min: view.from, max: view.to }, volume: null })

  it('go evenly from the one to the other', () => {
    const at = spansBetween({ prices: { min: 0, max: 499 } }, viewBetween({ from: 0, to: 499 }, { from: 100, to: 149 }), spansOf)
    expect(at(0).prices).toEqual({ min: 0, max: 499 })
    expect(at(0.5).prices).toEqual({ min: 50, max: 324 })
    expect(at(1).prices!.min).toBeCloseTo(100, 6)
    expect(at(1).prices!.max).toBeCloseTo(149, 6)
    expect(at(0.5).volume).toBeUndefined()
  })

  it('step back with the view, so that the bars it shows then are on them', () => {
    const view = viewBetween({ from: 60, to: 90 }, { from: 380, to: 410 })
    const at = spansBetween({ prices: { min: 60, max: 90 } }, view, spansOf)
    expect(at(0).prices!.min).toBeCloseTo(60, 6)
    expect(at(1).prices!.max).toBeCloseTo(410, 6)
    expect(widthOf(view(0.5))).toBeGreaterThan(150)
    expect(at(0.5).prices!.min).toBeCloseTo(view(0.5).from, 0)
    expect(at(0.5).prices!.max).toBeCloseTo(view(0.5).to, 0)
    // Without a jump from one step to the next.
    const fine = Array.from({ length: 101 }, (_, step) => at(step / 100).prices!.max)
    for (let step = 1; step < fine.length; step++) expect(Math.abs(fine[step] - fine[step - 1])).toBeLessThan(16)
  })
})

describe('a view sent elsewhere', () => {
  /** A chart that shows what it is given at once. */
  const chart = () => {
    let view: View | null = { from: 0, to: 100 }
    const shown: View[] = []
    const way = glidingView({
      look: () => view,
      show: (next) => {
        view = next
        shown.push(next)
      },
      measure: () => (given) => ({ prices: { min: given.from, max: given.to }, volume: null }),
    })
    return { way, shown, look: () => view, empty: () => (view = null) }
  }

  it('is shown on its way, its scale with it, then left to the call that ends it', async () => {
    const { way, shown } = chart()
    const arrive = vi.fn()
    way.send({ to: { from: 40, to: 60 }, arrive })
    expect(shown).toEqual([{ from: 0, to: 100 }])
    expect(way.goal()).toEqual({ from: 40, to: 60 })
    expect(way.span('prices')).toEqual({ min: 0, max: 100 })
    // A scale with nothing on it is the library's.
    expect(way.span('volume')).toBeNull()
    await vi.waitFor(() => expect(arrive).toHaveBeenCalledTimes(1), { timeout: 2000 })
    expect(shown.length).toBeGreaterThan(5)
    expect(way.going()).toBe(false)
    expect(way.span('prices')).toBeNull()
  })

  it('goes on from where it is when sent elsewhere, and stays where it is once taken in hand', async () => {
    const { way, shown, look } = chart()
    const [first, second] = [vi.fn(), vi.fn()]
    way.send({ to: { from: 40, to: 60 }, arrive: first })
    await vi.waitFor(() => expect(shown.length).toBeGreaterThan(4))
    const on = shown.at(-1)!
    way.send({ to: { from: 0, to: 20 }, arrive: second })
    expect(shown.at(-1)).toEqual(on)
    await vi.waitFor(() => expect(shown.length).toBeGreaterThan(8))
    way.stop()
    const left = look()
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(look()).toEqual(left)
    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()
  })

  it('is there at once while nothing is in view', () => {
    const { way, shown, empty } = chart()
    empty()
    const arrive = vi.fn()
    way.send({ to: { from: 40, to: 60 }, arrive })
    expect(arrive).toHaveBeenCalledTimes(1)
    expect(shown).toEqual([])
  })
})
