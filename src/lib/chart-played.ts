// A chart played to a moment (Playback, in a ChartGroup): it is rendered as that begins and ends, and what it shows of the
// moment is drawn again by hand at each frame, by the engine of its glides (glide.ts).
import { useContext, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'

import { lineAt, placeOn } from './chart-frame.js'
import type { ChartFrame } from './chart-frame.js'
import type { GlidingChart } from './chart-glide.js'
import { ChartGroupContext } from './chart-group.js'

/** What a chart draws of the moment played, by its names in the drawing. */
export interface Played {
  /** Whether a moment is played: none, and all of the chart is shown. */
  on: boolean
  /** How far the chart was by then, from its left. */
  past: (at: ChartFrame) => { width: number }
  /** The line across the plot, there. */
  moment: (at: ChartFrame) => { x1: number; x2: number; visibility: 'hidden' | undefined }
  /** The point of a line there: none in a gap. */
  point: (line: string, at: ChartFrame) => { cx: number; cy: number; visibility: 'hidden' | undefined }
}

/** How strongly what is to come is drawn, once it has faded. */
export const TO_COME = 0.22

const NEVER = () => () => {}

/** The names of what is drawn of the moment, in the chart's drawing. */
export const PLAYED = { past: 'played-past', moment: 'played-moment', point: (line: string) => `played:${line}` }

/** The moment played, as *chart* draws it along these lines; its own *moments* are among those the playback steps by. */
export function usePlayed(chart: GlidingChart, lines: readonly string[], moments: readonly number[]): Played {
  const store = useContext(ChartGroupContext)?.played
  const on = useSyncExternalStore(store?.subscribe ?? NEVER, () => (store?.read() ?? null) !== null, () => false)

  const latest = useRef(moments)
  useEffect(() => {
    latest.current = moments
  })
  useEffect(() => store?.follow(() => latest.current), [store])

  // After each render, which may have put back what it knew of: drawn where the moment is, then at each of its frames.
  useLayoutEffect(() => {
    if (!store || !on) return
    const names = [PLAYED.past, PLAYED.moment, ...lines.map(PLAYED.point)]
    const draw = () => chart.drawn.redraw(names)
    draw()
    return store.subscribe(draw)
  })

  /** Where the moment is in the plot, from 0 to 1: before it, or past it, where a stretch alone is shown. */
  const placeIn = (at: ChartFrame) => placeOn(at.x, store?.read() ?? at.x.low)
  const hiddenPast = (place: number) => (place < 0 || place > 1 ? ('hidden' as const) : undefined)
  return {
    on,
    past: (at) => {
      const place = placeIn(at)
      return { width: place >= 1 ? chart.width : Math.max(0, chart.plotOf(at).x(place)) }
    },
    moment: (at) => {
      const place = placeIn(at)
      const x = chart.plotOf(at).x(Math.max(0, Math.min(1, place)))
      return { x1: x, x2: x, visibility: hiddenPast(place) }
    },
    point: (line, at) => {
      const place = placeIn(at)
      const there = lineAt(at, line, store?.read() ?? at.x.low)
      const plot = chart.plotOf(at)
      return { cx: plot.x(there?.x ?? 0), cy: plot.y(there?.y ?? 0), visibility: there ? hiddenPast(place) : 'hidden' }
    },
  }
}
