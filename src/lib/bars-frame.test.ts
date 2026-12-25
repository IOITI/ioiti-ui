import { describe, expect, it } from 'vitest'

import { barsGlide, GLIDING_BARS, sameBars } from './bars-frame.js'
import type { BarsFrame } from './bars-frame.js'
import { scaleOver } from './chart-frame.js'

/** Categories side by side in a plot of 400 by 100 pixels, one bar each, on a scale from zero to *max*. */
function bars(values: Record<string, number>, { max = 100, left = 40, right = 440 } = {}): BarsFrame {
  const keys = Object.keys(values)
  const step = (right - left) / keys.length
  return {
    left,
    top: 10,
    right,
    bottom: 110,
    y: scaleOver(max, 0),
    step,
    categories: new Map(
      keys.map((key, index) => {
        const middle = left + step * (index + 0.5)
        const height = (values[key] / max) * 100
        return [key, { middle, bars: { a: { x: middle - 10, y: 110 - height, width: 20, height, top: 6, bottom: 0 } } }]
      }),
    ),
  }
}

const steps = (from: BarsFrame, to: BarsFrame) => barsGlide(from, to) as (progress: number) => BarsFrame
const bar = (frame: BarsFrame, key: string) => frame.categories.get(key)!.bars.a

describe('barsGlide', () => {
  const week = bars({ mon: 10, tue: 20, wed: 30, thu: 40 })

  it('draws the old bars first, and the new ones last', () => {
    const next = bars({ tue: 25, wed: 30, thu: 40, fri: 50 }, { max: 200, left: 60 })
    const step = steps(week, next)
    for (const key of week.categories.keys()) expect(bar(step(0), key)).toEqual(bar(week, key))
    for (const [key, category] of next.categories)
      for (const [side, value] of Object.entries(category.bars.a)) expect(bar(step(1), key)[side as 'x']).toBeCloseTo(value, 9)
    expect(step(1).left).toBe(60)
  })

  it('has a new day push the others along: it comes in by one edge as the first goes out by the other', () => {
    const next = bars({ tue: 20, wed: 30, thu: 40, fri: 50 })
    const step = steps(week, next)
    // Out of the plot at first, at its own height already.
    expect(bar(step(0), 'fri')).toMatchObject({ x: 480, y: 60, height: 50 })
    expect(bar(step(1), 'mon').x).toBe(-20)
    // All of them a step along, together.
    for (const key of ['mon', 'tue', 'wed', 'thu', 'fri']) expect(bar(step(0), key).x - bar(step(1), key).x).toBeCloseTo(100, 9)
  })

  it('grows a category from zero where it comes between two, and takes one away there', () => {
    const next = bars({ mon: 10, tue: 20, new: 80, wed: 30, thu: 40 })
    const step = steps(week, next)
    // Between Tuesday and Wednesday as they stand.
    expect(step(0).categories.get('new')!.middle).toBe(240)
    expect(bar(step(0), 'new')).toMatchObject({ y: 110, height: 0 })
    const back = steps(next, week)
    expect(back(1).categories.get('new')!.middle).toBeCloseTo(240, 9)
    expect(bar(back(1), 'new').height).toBe(0)
  })

  it('has each category go to its new place when their order changes', () => {
    const next = bars({ thu: 40, wed: 30, tue: 20, mon: 10 })
    const step = steps(week, next)
    expect(step(0.5).categories.get('mon')!.middle).toBe(240)
    expect(step(1).categories.get('mon')!.middle).toBe(bars({ a: 1, b: 1, c: 1, d: 1 }).categories.get('d')!.middle)
  })

  it('moves the bars with their scale: one whose value stays is where the axis has it, all the way', () => {
    const next = bars({ mon: 10, tue: 20, wed: 30, thu: 160 }, { max: 200 })
    const half = steps(week, next)(0.5)
    const on = (value: number) => half.top + (half.y.start + ((value - half.y.low) / (half.y.high - half.y.low)) * (half.y.end - half.y.start)) * 100
    expect(bar(half, 'wed').y).toBeCloseTo(on(30), 9)
  })

  it('goes on from where it is, what was leaving with it', () => {
    const half = steps(week, bars({ tue: 20, wed: 30, thu: 40, fri: 50 }))(0.5)
    const step = steps(half, bars({ wed: 30, thu: 40, fri: 50, sat: 60 }))
    for (const key of half.categories.keys()) expect(bar(step(0), key)).toEqual(bar(half, key))
  })

  it('grows a series that was not there from the middle of its category', () => {
    const next = bars({ mon: 10, tue: 20, wed: 30, thu: 40 })
    const more: BarsFrame = {
      ...next,
      categories: new Map([...next.categories].map(([key, each]) => [key, { ...each, bars: { ...each.bars, b: { ...each.bars.a, x: each.bars.a.x + 5 } } }])),
    }
    expect(steps(week, more)(0).categories.get('mon')!.bars.b).toMatchObject({ x: 90, y: 110, width: 0, height: 0 })
  })

  it('is drawn at once at another size, for another chart, and past the bars a frame can move', () => {
    expect(barsGlide(week, bars({ mon: 10, tue: 20, wed: 30, thu: 40 }, { right: 500 }))).toBeNull()
    expect(barsGlide(week, bars({ jan: 10, feb: 20, mar: 30, mon: 40 }))).toBeNull()
    expect(barsGlide(week, bars({ jan: 10, feb: 20, tue: 30, mon: 40 }))).not.toBeNull()
    const many = (by: number) => bars(Object.fromEntries(Array.from({ length: GLIDING_BARS + 1 }, (_, index) => [`d${index}`, index * by])))
    expect(barsGlide(many(1), many(2))).toBeNull()
  })
})

describe('sameBars', () => {
  it('tells a drawing by what it draws, not by what it is made of', () => {
    const values = { mon: 10, tue: 20 }
    expect(sameBars(bars(values), bars(values))).toBe(true)
    expect(sameBars(bars(values), bars({ mon: 10, tue: 21 }))).toBe(false)
    expect(sameBars(bars(values), bars({ tue: 10, mon: 20 }))).toBe(false)
    expect(sameBars(bars(values), bars(values, { max: 200 }))).toBe(false)
    expect(sameBars(bars(values), bars(values, { left: 41 }))).toBe(false)
    expect(sameBars(bars(values), bars({ mon: 10 }))).toBe(false)
  })
})
