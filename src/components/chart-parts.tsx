// What the charts draw alike, each part where the drawing on its way has it (src/lib/chart-glide.ts).
import { AnimatePresence, motion } from 'framer-motion'
import { useId } from 'react'
import type { ReactNode } from 'react'

import { AXIS_COLOUR, GRID_COLOUR } from '../lib/chart-colours.js'
import { placeOn } from '../lib/chart-frame.js'
import type { GlidingChart, GlidingPlot } from '../lib/chart-glide.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { METER_COLOUR } from './meter-tones.js'
import type { MeterTone } from './meter-tones.js'

/** The words of the axes. */
const TICK = 'fill-muted-foreground text-[11px] tabular-nums'
const WORD = 'fill-muted-foreground text-[11px]'

/** The marks of an axis: those new data brings fade in as those it leaves fade out, all of them gliding meanwhile. */
export function Marks({ still, marks }: { still: boolean; marks: { key: string | number; mark: ReactNode }[] }) {
  const drawn = marks.map(({ key, mark }) => (
    <motion.g
      key={key}
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: motionTransitions.easeExit }}
      transition={motionTransitions.easeSoft}
    >
      {mark}
    </motion.g>
  ))
  // One that has faded out changes no layout: the others are not drawn again for it, in the middle of a glide.
  return still ? (
    drawn
  ) : (
    <AnimatePresence initial={false} presenceAffectsLayout={false}>
      {drawn}
    </AnimatePresence>
  )
}

/** The value axis: its lines across the plot, zero's the darkest, each with its value. */
export function ValueAxis({ chart, ticks, texts }: { chart: GlidingPlot; ticks: number[]; texts: string[] }) {
  return (
    <Marks
      still={chart.still}
      marks={ticks.map((tick, index) => ({
        key: tick,
        mark: (
          <>
            <line
              {...chart.drawn(`grid:${tick}`, (at) => ({ x1: at.left, y1: chart.y(tick, at), y2: chart.y(tick, at), ...chart.seen(placeOn(at.y, tick), at) }))}
              x2={chart.width - chart.right}
              stroke={tick === 0 ? AXIS_COLOUR : GRID_COLOUR}
            />
            <text
              {...chart.drawn(`value:${tick}`, (at) => ({ x: at.left - 8, y: chart.y(tick, at), ...chart.seen(placeOn(at.y, tick), at) }))}
              textAnchor="end"
              dominantBaseline="middle"
              className={TICK}
            >
              {texts[index]}
            </text>
          </>
        ),
      }))}
    />
  )
}

/** The words along the other axis, `y` pixels from the chart's top. A `scale` tells its moments from another's, of other words. */
export function PlaceAxis({ chart, ticks, scale = '', y, say }: { chart: GlidingChart; ticks: number[]; scale?: string; y: number; say: (tick: number) => string }) {
  return (
    <Marks
      still={chart.still}
      marks={ticks.map((tick) => ({
        key: `${scale} ${tick}`,
        mark: (
          <text {...chart.drawn(`place:${scale}:${tick}`, (at) => ({ x: chart.x(tick, at), ...chart.seen(placeOn(at.x, tick), at) }))} y={y} textAnchor="middle" className={TICK}>
            {say(tick)}
          </text>
        ),
      }))}
    />
  )
}

/** Moments marked across the plot, each named at its top. */
export function Markers({ chart, markers }: { chart: GlidingChart; markers: { at: number; label: string }[] }) {
  return markers.map((marker) => {
    const name = `${marker.label}-${marker.at}`
    return (
      <g key={name} {...chart.drawn(`marker:${name}`, (at) => chart.seen(placeOn(at.x, marker.at), at))}>
        <line
          {...chart.drawn(`marker-line:${name}`, (at) => ({ x1: chart.x(marker.at, at), x2: chart.x(marker.at, at) }))}
          y1={chart.top}
          y2={chart.top + chart.height}
          stroke={AXIS_COLOUR}
          strokeDasharray="3 3"
        />
        <text {...chart.drawn(`marker-name:${name}`, (at) => ({ x: chart.x(marker.at, at) + 4 }))} y={chart.top + 2} dominantBaseline="hanging" className={WORD}>
          {marker.label}
        </text>
      </g>
    )
  })
}

/** Lines across the plot at a value (a limit, a target), each in its tone, named at their end. */
export function Limits({ chart, limits }: { chart: GlidingChart; limits: { value: number; label?: string; tone?: MeterTone }[] }) {
  return limits.map(({ value, label, tone = 'neutral' }) => {
    const name = `${value}-${label ?? ''}`
    return (
      <g key={name}>
        <line
          {...chart.drawn(`limit:${name}`, (at) => ({ x1: at.left, y1: chart.y(value, at), y2: chart.y(value, at) }))}
          x2={chart.width - chart.right}
          stroke={METER_COLOUR[tone]}
          strokeDasharray="6 4"
          strokeWidth={1.25}
        />
        {label && (
          <text {...chart.drawn(`limit-name:${name}`, (at) => ({ y: chart.y(value, at) - 4 }))} x={chart.width - chart.right} textAnchor="end" className={WORD}>
            {label}
          </text>
        )}
      </g>
    )
  })
}

/**
 * The lines, the bands, the bars: on their way, cut at the edges of the plot, but for the width of a stroke, and at the top
 * of the chart, which a value above the old scale would pass, over what is above it on the page.
 */
export function InPlot({ chart, children }: { chart: GlidingPlot; children: ReactNode }) {
  const clip = useId()
  return (
    <>
      {!chart.still && (
        <clipPath id={clip}>
          <rect {...chart.drawn(`clip:${clip}`, (at) => ({ x: at.left - 1, width: chart.roomOf(at) + 2 }))} y={0} height={chart.top + chart.height + 2} />
        </clipPath>
      )}
      <g {...chart.drawn(`plot:${clip}`, (at) => ({ clipPath: at.gliding ? `url(#${clip})` : undefined }))}>{children}</g>
    </>
  )
}

/** The moment that is read: a line across the plot, and a dot on each line there. */
export function ReadMoment({ chart, moment, points }: { chart: GlidingChart; moment: number; points: { key: string; color: string; value: number }[] }) {
  return (
    <g>
      <line {...chart.drawn('read', (at) => ({ x1: chart.x(moment, at), x2: chart.x(moment, at) }))} y1={chart.top} y2={chart.top + chart.height} stroke={AXIS_COLOUR} />
      {points.map((point) => (
        <circle
          key={point.key}
          {...chart.drawn(`read:${point.key}`, (at) => chart.point(point.key, moment, point.value, at))}
          r={3.5}
          fill={point.color}
          className="stroke-surface"
          strokeWidth={1.5}
        />
      ))}
    </g>
  )
}
