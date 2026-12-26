// The view of the candles sent elsewhere (to a trade chosen, to a period, by a key): it glides there where it cut, the
// scales of its values with it, so that one sees where in the day one went. The library is given the view at each frame of
// the page, and makes its own call at the end: at rest, the chart is as it would have drawn it.
import type { Transition } from 'framer-motion'

import { play } from '../lib/glide.js'
import { motionTransitions } from '../lib/motion-tokens.js'

/** What is in view, as the library counts it: the index of the first point in time and of the last, in parts of a bar. */
export interface View {
  from: number
  to: number
}

/** What a scale of values goes from and to. */
export interface Span {
  min: number
  max: number
}

/** The scales of a chart: the prices', with the lines over them, the volume's, the one of the line under them. */
export type ScaleName = 'prices' | 'volume' | 'pane'
export type Spans = Partial<Record<ScaleName, Span | null>>

/** A point of a series, as the library is given it: a candle, a value, or a gap. */
interface Point {
  time: number
  low?: number
  high?: number
  value?: number
}

/** The bars a view holds, as the library counts them. */
const widthOf = ({ from, to }: View) => to - from + 1

const mix = (a: number, b: number, share: number) => a + (b - a) * share

/**
 * Each step from a view to another. Two that share some of their bars: the eye's own zoom, by the same factor at each
 * moment, about the bar that stays in its place. Two that do not: back until both are nearly in sight, then in again (van
 * Wijk and Nuij's way), where bars by the hundred would run past.
 */
export function viewBetween(from: View, to: View): (progress: number) => View {
  const [wide, next] = [widthOf(from), widthOf(to)]
  if (from.from <= to.to && to.from <= from.to) {
    const factor = next / wide
    const share = Math.abs(factor - 1) < 0.001 ? (progress: number) => progress : (progress: number) => (factor ** progress - 1) / (factor - 1)
    return (progress) => (progress >= 1 ? to : { from: mix(from.from, to.from, share(progress)), to: mix(from.to, to.to, share(progress)) })
  }
  const [middle, far] = [(from.from + from.to) / 2, (to.from + to.to - from.from - from.to) / 2]
  const away = Math.abs(far)
  // How much it steps back, and so how far it goes in one step: their paper's own middle ground.
  const back = 2
  const bend = (width: number, sign: number) => {
    const slope = (next ** 2 - wide ** 2 + sign * back ** 2 * away ** 2) / (2 * width * back * away)
    return Math.log(Math.sqrt(slope ** 2 + 1) - slope)
  }
  const [start, end] = [bend(wide, 1), bend(next, -1)]
  return (progress) => {
    // Its two ends as they were given: a rounding would count one bar more.
    if (progress <= 0) return from
    if (progress >= 1) return to
    const at = mix(start, end, progress)
    const gone = (wide / (back * away)) * (Math.cosh(start) * Math.tanh(at) - Math.sinh(start))
    const [centre, half] = [middle + far * gone, ((wide * Math.cosh(start)) / Math.cosh(at) - 1) / 2]
    return { from: centre - half, to: centre + half }
  }
}

/** The points in time the library counts: those of every series, in order. */
export function timesOf(series: readonly (readonly Point[])[]): number[] {
  const all = new Set<number>()
  for (const points of series) for (const { time } of points) all.add(time)
  return [...all].sort((a, b) => a - b)
}

/** What *series*, on one scale, go from and to in a view, of the points in time the library counts; `null`, none is there. */
export function spanIn(series: readonly (readonly Point[])[], times: readonly number[], view: View): Span | null {
  const first = times[Math.max(0, Math.floor(view.from))]
  const last = times[Math.min(times.length - 1, Math.ceil(view.to))]
  if (first === undefined || last === undefined) return null
  let [min, max] = [Infinity, -Infinity]
  for (const points of series) {
    for (const { time, value, low = value, high = value } of points) {
      if (low === undefined || high === undefined || time < first || time > last) continue
      min = Math.min(min, low)
      max = Math.max(max, high)
    }
  }
  return min <= max ? { min, max } : null
}

const SCALES: readonly ScaleName[] = ['prices', 'volume', 'pane']
// The moments looked at for the one it shows the most bars at.
const LOOKED = Array.from({ length: 19 }, (_, step) => (step + 1) / 20)

/**
 * Each step of the scales along *view*, *spansOf* saying what each goes from and to in a view: evenly from *held* to where it
 * ends, and stepping back with a view that does, wide enough there for the bars it shows.
 */
export function spansBetween(held: Spans, view: (progress: number) => View, spansOf: (view: View) => Spans): (progress: number) => Spans {
  const holds = spansOf(view(1))
  const width = (progress: number) => widthOf(view(progress))
  const [first, last] = [width(0), width(1)]
  const back = LOOKED.reduce((most, each) => (width(each) > width(most) ? each : most), 0)
  const steps = back > 0 && width(back) > last
  const most = width(back) - mix(first, last, back)
  const there = steps ? spansOf(view(back)) : {}
  return (progress) => {
    const out = steps ? Math.max(0, (width(progress) - mix(first, last, progress)) / most) : 0
    const spans: Spans = {}
    for (const scale of SCALES) {
      const [a, b, wide] = [held[scale], holds[scale], there[scale]]
      if (!a || !b) continue
      const further = wide ? { min: Math.min(0, wide.min - mix(a.min, b.min, back)), max: Math.max(0, wide.max - mix(a.max, b.max, back)) } : { min: 0, max: 0 }
      spans[scale] = { min: mix(a.min, b.min, progress) + out * further.min, max: mix(a.max, b.max, progress) + out * further.max }
    }
    return spans
  }
}

export interface Sent {
  /** Where the view goes. */
  to: View
  /** The library's own call, once it is there. */
  arrive: () => void
  /** Where it starts from, if not from what is in view. */
  from?: View
  transition?: Transition
}

/**
 * The glides of a chart's view. *look* says what is in view, *show* writes it, *measure* gives what says what each scale goes
 * from and to in a view, of the chart as it is.
 */
export function glidingView({ look, show, measure }: { look: () => View | null; show: (view: View) => void; measure: () => (view: View) => Spans }) {
  let halt: (() => void) | null = null
  let goal: View | null = null
  let shown: View | null = null
  let spans: Spans | null = null

  const stop = () => {
    halt?.()
    halt = null
    goal = null
    shown = null
    spans = null
  }

  return {
    /** Whether it is on its way. */
    going: () => goal !== null,
    /** Where the view is, or where it is going: a key pressed on the way counts from there. */
    goal: () => goal ?? look(),
    /** What a scale goes from and to on the way; `null` at rest, where it is the library's. */
    span: (scale: ScaleName) => spans?.[scale] ?? null,
    send: ({ to, arrive, from, transition = motionTransitions.easeSoft }: Sent) => {
      const start = from ?? shown ?? look()
      if (!start) return arrive()
      const spansOf = measure()
      const view = viewBetween(start, to)
      const scales = spansBetween(spans ?? spansOf(start), view, spansOf)
      stop()
      goal = to
      const step = (progress: number) => {
        shown = view(progress)
        spans = scales(progress)
        show(shown)
      }
      step(0)
      halt = play(
        step,
        () => {
          stop()
          arrive()
        },
        transition,
      )
    },
    /** Left where it is: the reader has it in hand. */
    stop,
  }
}
