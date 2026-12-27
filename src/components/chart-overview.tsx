// All of a chart in a strip under it, the stretch that is shown a window on it. Held by its middle the window moves along,
// by an edge it widens or narrows, and a press beside it sends it there. Its edges are range inputs, for the keys and a
// screen reader's own commands. While it is held, the charts that show the stretch follow at each frame (held-span.ts);
// the page is told of it once, as it is let go of. Internal.
import { Fragment, memo, useEffect, useId, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'

import { bandOf, curveOf, lineOf, mix, placeOn, scaleOver } from '../lib/chart-frame.js'
import type { ChartFrame } from '../lib/chart-frame.js'
import { useChartGlide } from '../lib/chart-glide.js'
import type { ChartSpan } from '../lib/chart-group.js'
import { drawnTo, momentsOf, movedBy, partAt, REACH } from '../lib/chart-window.js'
import type { WindowBounds, WindowPart } from '../lib/chart-window.js'
import { useGlide } from '../lib/glide.js'
import type { HeldStore } from '../lib/held-span.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { DRAWN_GRIP, GRIP_RANGE } from '../lib/range-input.js'
import { cn } from '../lib/utils.js'
import { Marks } from './chart-parts.js'
import { useMessages } from './locale-context.js'

/** How high the strip is, and the air over and under its lines, in pixels. */
const HEIGHT = 36
const AIR = 5
/** Half of a grip: the strip stands that far from the chart's sides, for one at its end to be whole. */
const SIDE = 4
/** How narrow a hand makes the window, in pixels; and how far it goes for a press to move anything. */
const NARROWEST = 8
const DRAGGED = 4
/** How strongly what is out of the window is drawn. */
const OUT = 0.35

/** A line of the chart, its points as moments and values, split at its gaps. */
export interface OverviewLine {
  key: string
  color: string
  shown: boolean
  parts: (readonly [number, number])[][]
  /** The one a band stands on, in a stack. */
  under?: string
}

interface WholeProps {
  times: readonly number[]
  /** Those hidden too: a band stands on one. */
  lines: readonly OverviewLine[]
  stacked: boolean
  zero: boolean
  /** As wide as the chart, in pixels. */
  width: number
  still: boolean
}

/** The lines, over all there is: drawn again for other data only, not as the window moves. */
const Whole = memo(function Whole({ times, lines, stacked, zero, width, still }: WholeProps) {
  const values = lines.filter((line) => line.shown).flatMap((line) => line.parts.flat().map(([, value]) => value))
  if (zero || stacked) values.push(0)
  const [x, y] = [scaleOver(times[0], times[times.length - 1]), scaleOver(Math.max(...values), Math.min(...values))]
  const drawing: ChartFrame = {
    moments: times,
    left: 0,
    x,
    y,
    base: placeOn(y, 0),
    lines: Object.fromEntries(lines.map((line) => [line.key, lineOf(line.parts, x, y)])),
  }
  const chart = useChartGlide(drawing, { width, height: HEIGHT - 2 * AIR, top: AIR, right: 0 }, { empty: values.length === 0, still })
  return (
    <Marks
      still={still}
      marks={lines
        .filter((line) => line.shown)
        .map((line) => ({
          key: line.key,
          mark: line.parts.map((_, index) => (
            <Fragment key={index}>
              {stacked && (
                <path
                  {...chart.drawn(`band:${line.key}:${index}`, (at) => {
                    const upper = at.lines[line.key]?.[index]
                    return upper ? { d: bandOf(upper, line.under === undefined ? undefined : at.lines[line.under]?.[index], at, chart.plotOf(at)) } : {}
                  })}
                  fill={line.color}
                  fillOpacity={0.3}
                />
              )}
              <path
                {...chart.drawn(`line:${line.key}:${index}`, (at) => {
                  const there = at.lines[line.key]?.[index]
                  return there ? { d: curveOf(there, at, chart.plotOf(at)) } : {}
                })}
                fill="none"
                stroke={line.color}
                strokeLinejoin="round"
              />
            </Fragment>
          )),
        }))}
    />
  )
})

const EDGES = ['from', 'to'] as const
type Edge = (typeof EDGES)[number]

const AT: Record<Edge, string> = { from: 'left-[calc(var(--shown-from)*100%)]', to: 'left-[calc(var(--shown-to)*100%)]' }

/** What each key moves an edge by, as a share of a page or of the whole. */
const KEYS: Record<string, readonly [way: 1 | -1, by: 'one' | 'page' | 'all']> = {
  ArrowRight: [1, 'one'],
  ArrowUp: [1, 'one'],
  ArrowLeft: [-1, 'one'],
  ArrowDown: [-1, 'one'],
  PageUp: [1, 'page'],
  PageDown: [-1, 'page'],
  Home: [-1, 'all'],
  End: [1, 'all'],
}

const sameSpan = (a: ChartSpan, b: ChartSpan) => a.from === b.from && a.to === b.to
const spanBetween = (a: ChartSpan, b: ChartSpan) => (progress: number) => ({ from: mix(a.from, b.from, progress), to: mix(a.to, b.to, progress) })
const within = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

interface Press {
  id: number
  part: WindowPart
  /** Where it was pressed: in pixels, and the moment there. */
  x: number
  at: number
  /** The strip as it was then: it is not measured again at each step, once all that it moves was written. */
  box: DOMRect
  /** The window as it was taken, and what it stays within. */
  window: ChartSpan
  bounds: WindowBounds
  /** It has gone far enough to move something. */
  moving: boolean
  over: AbortController
}

export interface ChartOverviewProps extends WholeProps {
  /** What the chart is named, for its two edges to be told from another's. */
  name: string
  /** The stretch shown while none is held, its ends among the moments: all of them where none was chosen. */
  shown: ChartSpan
  held: HeldStore
  /** Told of the stretch as it is let go of, `null` for the whole; and whether by the keys, whose thumb says it itself. */
  onChoose: (span: ChartSpan | null, byKeys: boolean) => void
  /** A moment in words. */
  say: (t: number) => string
}

export function ChartOverview({ name, shown, held, onChoose, say, ...whole }: ChartOverviewProps) {
  const { times, width, still } = whole
  const { chart: words, numberInput } = useMessages()
  const mask = useId()
  const inputs = useRef<Partial<Record<Edge, HTMLInputElement | null>>>({})

  const end = times.length - 1
  const all: ChartSpan = { from: times[0], to: times[end] }
  const long = all.to - all.from || 1
  // Two moments are the least it holds: with no more of them, there is nothing to choose.
  const movable = end > 1
  const share = (moment: number) => (moment - all.from) / long
  const inShares = (span: ChartSpan): ChartSpan => ({ from: share(span.from), to: share(span.to) })
  const inner = Math.max(1, width - 2 * SIDE)

  const drawn = useGlide(inShares(shown), { same: sameSpan, between: spanBetween, still })
  // Where the hand has it at each frame, its thumbs where it goes; after a render too, which knows nothing of the hand.
  useLayoutEffect(() => {
    const draw = () => {
      const now = held.read()
      drawn.hold(now && (() => inShares(now.at)))
      momentsOf(times, now?.to ?? shown, 'from').forEach((index, place) => {
        const input = inputs.current[EDGES[place]]
        if (!input) return
        if (input.value !== String(index)) input.value = String(index)
        const text = say(times[index])
        if (input.getAttribute('aria-valuetext') !== text) input.setAttribute('aria-valuetext', text)
      })
    }
    draw()
    return held.subscribe(draw)
  })

  const seen = () => held.read()?.at ?? shown
  const letGo = (to: ChartSpan, part: WindowPart, byKeys: boolean) => {
    const [first, last] = momentsOf(times, to, part)
    const window = { from: times[first], to: times[last] }
    held.letGo(window, seen(), still ? null : byKeys ? motionTransitions.easeFast : motionTransitions.easeSoft)
    onChoose(first === 0 && last === end ? null : window, byKeys)
  }

  const press = useRef<Press | null>(null)
  /** The key that moves it, until it is let go of. */
  const key = useRef<string | null>(null)
  useEffect(
    () => () => {
      if (!press.current && key.current === null) return
      press.current?.over.abort()
      press.current = key.current = null
      held.drop()
    },
    [held],
  )

  const momentAt = (event: PointerEvent, box: DOMRect) => all.from + ((event.clientX - box.left - SIDE) / Math.max(1, box.width - 2 * SIDE)) * long
  const partUnder = (event: PointerEvent, box: DOMRect, { from, to } = seen()) => {
    const pixels = (moment: number) => share(moment) * inner
    return partAt(pixels(momentAt(event, box)), pixels(from), pixels(to), inner, event.pointerType === 'touch' ? REACH.touch : REACH.mouse)
  }
  /** Where the pointer has it now. */
  const underHand = ({ part, at, box, window, bounds }: Press, event: PointerEvent) =>
    part === 'whole' ? drawnTo(at, momentAt(event, box), bounds) : movedBy(window, part, momentAt(event, box) - at, bounds)
  /** Pressed beside it, it comes there by its middle, which is then held. */
  const bring = (now: Press, event: PointerEvent) => {
    const half = (now.window.to - now.window.from) / 2
    now.at = momentAt(event, now.box)
    now.window = movedBy({ from: now.at - half, to: now.at + half }, 'middle', 0, now.bounds)
    held.send(now.window, seen(), still ? null : motionTransitions.easeSoft)
    held.tell()
  }
  /** The end of a press; whether it moved anything: a hand may be quicker than a frame, where it is held from. */
  const finish = (now: Press, strip: HTMLElement) => {
    now.over.abort()
    press.current = null
    delete strip.dataset.held
    return now.moving || held.read() !== null
  }
  const giveUp = (now: Press, strip: HTMLElement) => {
    if (finish(now, strip)) held.letGo(shown, seen(), still ? null : motionTransitions.easeSoft)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!movable || event.button !== 0 || !event.isPrimary) return
    const strip = event.currentTarget
    const box = strip.getBoundingClientRect()
    const window = seen()
    const over = new AbortController()
    const part = partUnder(event, box, window)
    const least = Math.min(window.to - window.from, Math.max(long / end, (NARROWEST / inner) * long))
    const now: Press = { id: event.pointerId, part, x: event.clientX, at: momentAt(event, box), box, window, bounds: { ...all, least }, moving: false, over }
    press.current = now
    strip.setPointerCapture?.(event.pointerId)
    strip.dataset.part = part
    strip.dataset.held = ''
    // The keys go on from the edge that is nearest, without its ring: it is the hand that is there.
    const nearest = part === 'to' || (part !== 'from' && Math.abs(now.at - window.to) < Math.abs(now.at - window.from)) ? 'to' : 'from'
    inputs.current[nearest]?.focus({ preventScroll: true, focusVisible: false })
    // Taken on its way, it stops there. A finger may be scrolling the page: it brings the window beside it as it goes along
    // the strip, or as it is lifted.
    if (part === 'beside') {
      if (event.pointerType !== 'touch') bring(now, event)
    } else if (held.read()) held.send(window, window, null)
    // Escape gives it up, heard before a dialog's.
    document.addEventListener(
      'keydown',
      (pressed) => {
        if (pressed.key !== 'Escape') return
        pressed.preventDefault()
        pressed.stopPropagation()
        giveUp(now, strip)
      },
      { capture: true, signal: over.signal },
    )
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const now = press.current
    if (!now) {
      if (movable && event.pointerType !== 'touch') event.currentTarget.dataset.part = partUnder(event, event.currentTarget.getBoundingClientRect())
      return
    }
    if (now.id !== event.pointerId) return
    if (!now.moving) {
      if (Math.abs(event.clientX - now.x) <= DRAGGED) return
      now.moving = true
      if (now.part === 'whole') return held.send(underHand(now, event), seen(), still ? null : motionTransitions.easeSoft)
      if (now.part === 'beside' && !held.read()) return bring(now, event)
    }
    held.move(underHand(now, event))
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const now = press.current
    if (!now || now.id !== event.pointerId) return
    if (now.part === 'beside' && !held.read()) bring(now, event)
    if (finish(now, event.currentTarget)) letGo(now.moving ? underHand(now, event) : now.window, now.part, false)
  }
  const onPointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    const now = press.current
    if (now && now.id === event.pointerId) giveUp(now, event.currentTarget)
  }

  /** Moves an edge by so many moments, or the whole window; whether anything moved. */
  const step = (edge: Edge, by: number, both: boolean) => {
    const [first, last] = momentsOf(times, held.read()?.to ?? shown, 'from')
    const whole = within(by, -first, end - last)
    const [from, to] = both ? [first + whole, last + whole] : edge === 'from' ? [within(first + by, 0, last - 1), last] : [first, within(last + by, first + 1, end)]
    if (from === first && to === last) return false
    held.send({ from: times[from], to: times[to] }, seen(), still ? null : motionTransitions.easeFast)
    return true
  }
  const letGoOfKey = () => {
    if (key.current === null) return
    key.current = null
    const to = held.read()?.to
    if (to) letGo(to, 'from', true)
  }
  const onKeyDown = (edge: Edge) => (event: KeyboardEvent<HTMLInputElement>) => {
    const moves = KEYS[event.key]
    if (!moves || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const [way, by] = moves
    if (step(edge, way * (by === 'one' ? 1 : by === 'page' ? Math.max(1, Math.round(end / 10)) : end), event.shiftKey)) key.current = event.key
  }

  return (
    <div
      role="presentation"
      {...drawn('window', (at) => ({ style: { '--shown-from': String(at.from), '--shown-to': String(at.to) } as CSSProperties }))}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={(event) => {
        if (!press.current) delete event.currentTarget.dataset.part
      }}
      // The focus stays where the press put it.
      onMouseDown={(event) => event.preventDefault()}
      onDoubleClick={() => letGo(all, 'whole', false)}
      className={cn(
        'relative mt-2 touch-pan-y select-none',
        movable &&
          'cursor-pointer data-[part=from]:cursor-ew-resize data-[part=middle]:cursor-grab data-[part=to]:cursor-ew-resize data-[part=whole]:cursor-crosshair data-held:data-[part=beside]:cursor-grabbing data-held:data-[part=middle]:cursor-grabbing',
      )}
    >
      <div role="group" aria-label={name} className="relative mx-1" style={{ height: HEIGHT }}>
        <svg aria-hidden width={inner} height={HEIGHT} className="absolute inset-0 rounded-md">
          <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={inner} height={HEIGHT}>
            <rect width={inner} height={HEIGHT} fill="white" fillOpacity={OUT} />
            <rect {...drawn('in-window', (at) => ({ x: at.from * inner, width: Math.max(0, at.to - at.from) * inner }))} height={HEIGHT} fill="white" />
          </mask>
          <g mask={`url(#${mask})`}>
            <Whole {...whole} width={inner} />
          </g>
        </svg>
        <span aria-hidden className="absolute inset-0 rounded-md border border-border" />
        <span
          aria-hidden
          className="absolute inset-y-0 left-[calc(var(--shown-from)*100%)] w-[calc((var(--shown-to)-var(--shown-from))*100%)] rounded-md bg-(--chart-series) opacity-10"
        />
        {EDGES.map((edge) => (
          <Fragment key={edge}>
            <span aria-hidden className={cn(DRAWN_GRIP, AT[edge])} />
            <input
              ref={(input) => {
                inputs.current[edge] = input
              }}
              type="range"
              min={0}
              max={end}
              step={1}
              disabled={!movable}
              aria-label={edge === 'from' ? numberInput.rangeFrom(words.overview) : numberInput.rangeTo(words.overview)}
              onKeyDown={onKeyDown(edge)}
              onKeyUp={(event) => event.key === key.current && letGoOfKey()}
              onBlur={letGoOfKey}
              // A screen reader's own command: no key is held.
              onChange={(event) => {
                const [first, last] = momentsOf(times, held.read()?.to ?? shown, 'from')
                const to = step(edge, Number(event.target.value) - (edge === 'from' ? first : last), false) && held.read()?.to
                if (to) letGo(to, 'from', true)
                else event.target.value = String(edge === 'from' ? first : last)
              }}
              className={cn(GRIP_RANGE, AT[edge])}
            />
          </Fragment>
        ))}
      </div>
    </div>
  )
}
