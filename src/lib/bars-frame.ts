// What a chart of bars draws, and each step from one drawing to the next, for new data to glide in (src/lib/glide.ts plays
// them): its categories are told by their keys, not by their places, so that a new day pushes the others along. In pixels,
// for a plot of one size: at another, it is drawn at once. Pure.
import { mix, placeOn, sameScale, scaleBetween, shiftBetween, valueOn } from './chart-frame.js'
import type { PlotFrame } from './chart-frame.js'

export interface Bar {
  x: number
  y: number
  width: number
  height: number
  /** How round its corners are: its top's, its bottom's. */
  top: number
  bottom: number
}

/** A category of the axis. */
export interface Category {
  /** Where its middle is. */
  middle: number
  /** Its bars, by their series. */
  bars: Readonly<Record<string, Bar>>
}

export interface BarsFrame extends PlotFrame {
  /** The plot's other edges. */
  top: number
  right: number
  bottom: number
  /** How wide a category is. */
  step: number
  /** In their order, by their keys. */
  categories: ReadonlyMap<string, Category>
}

const SIDES = ['x', 'y', 'width', 'height', 'top', 'bottom'] as const

const sameBar = (a: Bar | undefined, b: Bar) => a !== undefined && SIDES.every((side) => a[side] === b[side])

function sameCategory(a: Category, b: Category): boolean {
  const series = Object.keys(b.bars)
  return a.middle === b.middle && series.length === Object.keys(a.bars).length && series.every((key) => sameBar(a.bars[key], b.bars[key]))
}

/** Whether two plots stand in the same place, but for their left edge: the words beside it are longer or shorter. */
const samePlot = (a: BarsFrame, b: BarsFrame) => a.top === b.top && a.right === b.right && a.bottom === b.bottom

/** Whether two drawings at rest are the same one, whatever they were made of. */
export function sameBars(a: BarsFrame, b: BarsFrame): boolean {
  const [had, has] = [[...a.categories], [...b.categories]]
  return (
    samePlot(a, b) &&
    a.left === b.left &&
    sameScale(a.y, b.y) &&
    had.length === has.length &&
    has.every(([key, category], index) => key === had[index][0] && sameCategory(had[index][1], category))
  )
}

/** Where a drawing has a value, from its top. */
export const levelOf = (frame: BarsFrame, value: number) => frame.top + placeOn(frame.y, value) * (frame.bottom - frame.top)
const valueAt = (frame: BarsFrame, level: number) => valueOn(frame.y, (level - frame.top) / (frame.bottom - frame.top))

/**
 * A category as a drawing that does not have it would: beside the nearest one that both have, its bars at their height
 * where that is out of the plot, the window having moved on; between the two it is among, on the zero line, where it grows
 * or is taken away.
 */
function strangerIn(key: string, its: BarsFrame, other: BarsFrame): Category {
  const { middle, bars } = its.categories.get(key) as Category
  const keys = [...its.categories.keys()]
  const place = keys.indexOf(key)
  const nearest = (step: 1 | -1) => {
    for (let at = place + step; at >= 0 && at < keys.length; at += step) {
      const there = other.categories.get(keys[at])
      if (there) return there.middle + (place - at) * other.step
    }
    return null
  }
  const [before, after] = [nearest(-1), nearest(1)]
  // Among two that were side by side, each says a place: the one in the middle of them.
  const at = before !== null && after !== null ? (before + after) / 2 : (before ?? after ?? middle)
  const out = at + other.step / 2 <= other.left + 1 || at - other.step / 2 >= other.right - 1
  const level = (y: number) => (out ? levelOf(other, valueAt(its, y)) : levelOf(other, 0))
  return {
    middle: at,
    bars: Object.fromEntries(
      Object.entries(bars).map(([series, bar]) => {
        const y = level(bar.y)
        return [series, { ...bar, x: bar.x + at - middle, y, height: level(bar.y + bar.height) - y }]
      }),
    ),
  }
}

/** The most bars a chart moves at each frame of a glide, as `GLIDING_POINTS`: each is an element of its own to draw. */
export const GLIDING_BARS = 300

/**
 * Each step from what is drawn (at rest, or on its way itself) to new data, from 0 to 1; `null` where it is drawn at once:
 * a plot of another size, another chart (more than half of its categories were not there), or one of too many bars.
 */
export function barsGlide(from: BarsFrame, to: BarsFrame): ((progress: number) => BarsFrame) | null {
  const came = [...to.categories.keys()].filter((key) => !from.categories.has(key))
  if (!samePlot(from, to) || came.length * 2 > to.categories.size) return null
  const gone = [...from.categories.keys()].filter((key) => !to.categories.has(key))
  const ways = [
    ...[...to.categories].map(([key, category]) => [key, from.categories.get(key) ?? strangerIn(key, to, from), category] as const),
    ...gone.map((key) => [key, from.categories.get(key) as Category, strangerIn(key, from, to)] as const),
  ]
  if (ways.reduce((sum, [, , { bars }]) => sum + Object.keys(bars).length, 0) > GLIDING_BARS) return null

  const zero = levelOf(from, 0)
  const between = (was: Category, is: Category, progress: number): Category => ({
    middle: mix(was.middle, is.middle, progress),
    bars: Object.fromEntries(
      Object.entries(is.bars).map(([series, bar]) => {
        // A series that was not there grows from the middle of its category.
        const had = was.bars[series] ?? { ...bar, x: was.middle, y: zero, width: 0, height: 0 }
        return [series, Object.fromEntries(SIDES.map((side) => [side, mix(had[side], bar[side], progress)])) as unknown as Bar]
      }),
    ),
  })
  return (progress) => ({
    ...to,
    left: mix(from.left, to.left, progress),
    step: mix(from.step, to.step, progress),
    y: scaleBetween(from.y, to.y, progress),
    categories: new Map(ways.map(([key, was, is]) => [key, between(was, is, progress)])),
    gliding: true,
  })
}

/** The bars of a trend: values without names, their categories told by their places. */
export interface TrendBarsFrame extends BarsFrame {
  values: readonly number[]
}

/**
 * Each step from the bars of a trend to those of the one that follows it, as `barsGlide`'s: those that have left stand
 * before its first place, 0.
 */
export function trendBarsGlide(from: TrendBarsFrame, to: TrendBarsFrame): ((progress: number) => TrendBarsFrame) | null {
  if (from.values.length > GLIDING_BARS) return null
  const shift = shiftBetween(from.values, to.values)
  if (shift === null) return null
  const step = barsGlide({ ...from, categories: new Map([...from.categories].map(([place, category]) => [String(Number(place) - shift), category])) }, to)
  return step && ((progress) => ({ ...step(progress), values: to.values }))
}
