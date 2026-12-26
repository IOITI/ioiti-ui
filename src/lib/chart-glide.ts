// A chart that glides to its new data: where everything it draws stands, at rest and on its way (chart-frame.ts and
// bars-frame.ts say each step, glide.ts plays them).
import type { RefCallback } from 'react'

import { barsGlide, sameBars } from './bars-frame.js'
import type { BarsFrame } from './bars-frame.js'
import { chartGlide, knotAt, placeOn, sameFrame } from './chart-frame.js'
import type { ChartFrame, Plot, PlotFrame } from './chart-frame.js'
import { useGlide } from './glide.js'
import type { GlideOptions } from './glide.js'

export interface ChartBox {
  /** As wide as the chart, in pixels. */
  width: number
  /** The plot's own height, and its margins but the left one, which the drawing says. */
  height: number
  top: number
  right: number
}

/** A chart as its parts are drawn: each takes the drawing on its way (`at`), or the one it rests in. */
export interface GlidingPlot<Drawing extends PlotFrame = PlotFrame> extends ChartBox {
  /** Drawn at once, always. */
  still: boolean
  /** A stretch of what it has is shown: cut at the edges of the plot. */
  cut: boolean
  /** An element's attributes, as each drawing has them: `glide.ts`. */
  drawn: <Of extends Record<string, string | number | undefined>>(name: string, of: (at: Drawing) => Of) => Of & { ref: RefCallback<Element> }
  /** How wide its plot is there. */
  roomOf: (at: PlotFrame) => number
  /** Where a value is drawn. */
  y: (value: number, at?: PlotFrame) => number
  /** Whether a mark at a place of the plot (0 to 1) is seen: on its way, or where a stretch is shown, not once it has left it. */
  seen: (place: number, at: PlotFrame) => { visibility: 'hidden' | undefined }
}

/** A chart of lines. */
export interface GlidingChart extends GlidingPlot<ChartFrame> {
  /** The plot of a drawing: the fractions of it in pixels. */
  plotOf: (at: ChartFrame) => Plot
  /** Where a moment is drawn. */
  x: (moment: number, at?: ChartFrame) => number
  /** Where a point of a line is: on its way, where the line has it. */
  point: (line: string, moment: number, value: number, at: ChartFrame) => { cx: number; cy: number }
}

interface Rest {
  /** It has no data: nothing is drawn. */
  empty: boolean
  still: boolean
}

/** How narrow a plot may be, in pixels. */
const NARROWEST = 10

function useGlidingPlot<Drawing extends PlotFrame>(
  drawing: Drawing,
  box: ChartBox,
  { empty, ...options }: Rest & GlideOptions<Drawing>,
): GlidingPlot<Drawing> {
  const drawn = useGlide(empty ? null : drawing, options)
  return {
    ...box,
    still: options.still,
    cut: drawing.cut ?? false,
    drawn,
    roomOf: (at) => Math.max(NARROWEST, box.width - at.left - box.right),
    y: (value, at = drawing) => box.top + placeOn(at.y, value) * box.height,
    seen: (place, at) => ({ visibility: (at.gliding || at.cut) && (place < -0.01 || place > 1.01) ? 'hidden' : undefined }),
  }
}

/** A chart of lines as *drawing* has it; new data glides in, but where it is `still`. */
export function useChartGlide(drawing: ChartFrame, box: ChartBox, rest: Rest): GlidingChart {
  const plot = useGlidingPlot(drawing, box, { ...rest, same: sameFrame, between: chartGlide })
  const plotOf = (at: ChartFrame): Plot => ({
    x: (place) => at.left + place * plot.roomOf(at),
    y: (place) => box.top + place * box.height,
  })
  const x = (moment: number, at = drawing) => plotOf(at).x(placeOn(at.x, moment))
  return {
    ...plot,
    plotOf,
    x,
    point: (line, moment, value, at) => {
      const knot = at.gliding ? knotAt(at.lines[line], moment) : undefined
      return knot ? { cx: plotOf(at).x(knot.x), cy: plotOf(at).y(knot.y) } : { cx: x(moment, at), cy: plot.y(value, at) }
    },
  }
}

/** A chart of bars as *drawing* has it; new data glides in, but where it is `still`. */
export const useBarsGlide = (drawing: BarsFrame, box: ChartBox, rest: Rest): GlidingPlot<BarsFrame> =>
  useGlidingPlot(drawing, box, { ...rest, same: sameBars, between: barsGlide })
