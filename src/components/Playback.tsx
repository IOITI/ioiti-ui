import { cancelFrame, frame, useReducedMotionConfig } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, Ref } from 'react'

import { ChartGroupContext } from '../lib/chart-group.js'
import { useControllableState } from '../lib/controllable.js'
import { dataAttributes } from '../lib/data-attributes.js'
import type { DataAttributes } from '../lib/data-attributes.js'
import { devWarn } from '../lib/dev.js'
import { play } from '../lib/glide.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { beside, createPlayed, periodText } from '../lib/played.js'
import { DRAWN_THUMB, FILL, RANGE, TRACK } from '../lib/range-input.js'
import { useForwardedRef } from '../lib/refs.js'
import { timeOf } from '../lib/row-moment.js'
import type { Moment } from '../lib/row-moment.js'
import { cn } from '../lib/utils.js'
import { IconButton } from './IconButton.js'
import { useFormat, useLocale, useMessages } from './locale-context.js'
import { SegmentedControl } from './SegmentedControl.js'

export interface PlaybackProps extends DataAttributes {
  /** The first moment it plays (milliseconds, a `Date` or an ISO string): the opening of a day. A step, over a `FanChart`. */
  from: Moment
  /** The last one, once which all of it is shown again. */
  to: Moment
  /** The moment it stands at, in milliseconds; `null` for all of it shown. */
  value?: number | null
  /** The moment it stands at first, left to it: all of it is shown by default (`null`). */
  defaultValue?: number | null
  /**
   * Told of the moment it stands at, once it is let go of, paused, or played to its end (`null`). Never as it plays:
   * `usePlayedMoment` says it then.
   */
  onChange?: (value: number | null) => void
  /** Whether it plays, held by the page: another button of yours. It never starts by itself. */
  playing?: boolean
  /** Told as it starts and as it stops, by its button, a key or its end. */
  onPlayingChange?: (playing: boolean) => void
  /** How long the whole takes, in milliseconds, at its own speed (1): thirty seconds by default. */
  duration?: number
  /** The speeds to choose from, times its own; a single one is not shown. */
  speeds?: number[]
  /** The time zone the moments are read in. */
  timeZone?: string
  /**
   * The moment in words: by default the time of day within a day, the day where `from` and `to` are whole days apart, else
   * both. Over a `FanChart`, give it the words of a step.
   */
  formatTime?: (t: number) => string
  /** Its name for a screen reader: "Playback" by default. */
  'aria-label'?: string
  /** Its layout: it is as wide as the room it has, its speeds under it where that is narrow. */
  className?: string
  /** The handle's id (its range input). */
  id?: string
  /** The handle (its range input), to focus it. */
  ref?: Ref<HTMLInputElement>
}

const SPEEDS = [1, 2, 4]
/** Between two frames, the most that is played, in milliseconds: the page may have been hidden meanwhile. */
const LONGEST_FRAME = 250
/** The rows of a moment alone stay lit for this share of the whole, once it is reached: about a second at its own speed. */
const STAY = 1 / 25

/**
 * A day played again, in the `ChartGroup` it stands in: what is to come is faint in its charts (`LineChart`, `FanChart`,
 * `CandlestickChart`), a line and dots go along them, and the rows that have a `moment` are lit as they happen. Its button
 * or Space plays it and pauses it; its handle goes to any moment; the page's own figures follow with `usePlayedMoment`.
 */
export function Playback({
  from,
  to,
  value,
  defaultValue = null,
  onChange,
  playing: givenPlaying,
  onPlayingChange,
  duration = 30_000,
  speeds = SPEEDS,
  timeZone = 'UTC',
  formatTime,
  'aria-label': name,
  className,
  id,
  ref,
  ...rest
}: PlaybackProps) {
  const words = useMessages().chart
  const { locale, hourCycle } = useLocale()
  const { formatNumber } = useFormat()
  const reduce = useReducedMotionConfig()
  const group = useContext(ChartGroupContext)
  const [alone] = useState(createPlayed)
  const store = group?.played ?? alone

  const [start, end] = [timeOf(from), timeOf(to)]
  const length = Math.max(1, end - start)
  const text = useMemo(() => formatTime ?? periodText({ from: start, to: end, timeZone, locale, hourCycle }), [formatTime, start, end, timeZone, locale, hourCycle])
  const [stands, setStands] = useControllableState<number | null>(value, defaultValue, onChange)
  const [playing, setPlaying] = useControllableState(givenPlaying, false, onPlayingChange)
  const [speed, setSpeed] = useState(speeds[0] ?? 1)
  // At its end, all of it is shown: it is no moment any more. Nor is one kept from another day. A moment is a whole
  // millisecond, but over a few steps.
  const settled = (at: number | null) => (at === null || at < start || at >= end ? null : Math.max(start, length > 1000 ? Math.round(at) : at))

  const root = useRef<HTMLDivElement>(null)
  const said = useRef<HTMLSpanElement>(null)
  const [handle, setHandle] = useForwardedRef(ref)
  /** Taken by the pointer: nothing moves it meanwhile. */
  const held = useRef(false)
  /** Where it is as it plays; between two of the charts' points, where it goes from one to the next. */
  const at = useRef(start)
  /** Whether its clock is wound: it goes on from there over a render, or as the period changes, where it is in it. */
  const wound = useRef(false)

  // Each time it stops: it goes back to where the page holds it, if the page does.
  const [stops, setStops] = useState(0)
  const stand = (moment: number | null) => {
    const next = settled(moment)
    if (next !== stands) setStands(next)
    setStops((count) => count + 1)
  }
  /** What its clock and the pointer read, as it is now. */
  const latest = useRef({ duration, speed, reduce, letGo: () => {} })
  useEffect(() => {
    // Let go of while it plays, it goes on from there.
    latest.current = { duration, speed, reduce, letGo: () => (playing ? undefined : stand(store.read())) }
  })
  if (!group) devWarn('playback-alone')

  // The handle, its fill and its words, drawn by hand as the charts are: at each frame while it plays.
  useLayoutEffect(() => {
    const draw = () => {
      const moment = store.read() ?? end
      root.current?.style.setProperty('--played', String(Math.max(0, Math.min(1, (moment - start) / length))))
      const spoken = text(moment)
      if (said.current && said.current.textContent !== spoken) said.current.textContent = spoken
      const input = handle.current
      // A screen reader on it would talk all along as it plays: it is told where it is once it stops, and as it is sent
      // elsewhere, where it goes and not the way there.
      if (!input || (playing && !held.current && input === document.activeElement)) return
      const goal = playing || held.current ? moment : (settled(stands) ?? end)
      if (!held.current) input.value = String(goal)
      const words = text(goal)
      if (input.getAttribute('aria-valuetext') !== words) input.setAttribute('aria-valuetext', words)
    }
    draw()
    return store.subscribe(draw)
  })

  /** On its way to where it was sent: what stops it there. */
  const way = useRef<(() => void) | null>(null)
  const halt = () => {
    way.current?.()
    way.current = null
  }
  const placed = useRef(false)
  // Where it stands, it goes: glided there, but as it is first drawn, from another day, or where the hand has put it there
  // already.
  useLayoutEffect(() => {
    store.stay = length * STAY
    if (playing || held.current) return
    const goal = settled(stands)
    const was = store.read() ?? end
    halt()
    const still = !placed.current || was < start || latest.current.reduce || document.hidden || typeof Element.prototype.animate !== 'function'
    placed.current = true
    if (still || (goal ?? end) === was) return store.set(goal)
    way.current = play(
      (progress) => store.set(was + ((goal ?? end) - was) * progress),
      () => {
        way.current = null
        store.set(goal)
      },
      motionTransitions.easeFast,
    )
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- as it stops, where it stands is told just after: `stops`
  }, [store, stands, stops, start, end])
  // Taken off the page, it plays nothing: all of the charts is shown.
  useLayoutEffect(
    () => () => {
      halt()
      placed.current = false
      store.set(null)
    },
    [store],
  )

  useEffect(() => {
    if (!playing) {
      wound.current = false
      return
    }
    // From where it stands, or was sent; from the start again, once all of it is shown, and for another day.
    at.current = Math.max(start, (wound.current ? (at.current < end ? at.current : null) : settled(stands)) ?? start)
    wound.current = true
    let last: number | null = null
    const step = ({ timestamp }: { timestamp: number }) => {
      const passed = last === null ? 0 : Math.min(timestamp - last, LONGEST_FRAME)
      last = timestamp
      if (held.current || way.current) return
      const { duration, speed, reduce } = latest.current
      at.current += (passed / Math.max(1, duration)) * speed * length
      if (at.current >= end) {
        cancelFrame(step)
        store.set(null)
        stand(null)
        setPlaying(false)
        return
      }
      // Reduced, it goes from a point of the charts to the next, and rests there.
      store.set(reduce ? (beside(store.points(), at.current, 0, start, end) ?? start) : at.current)
    }
    frame.update(step, true)
    return () => cancelFrame(step)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- its clock goes on over a render: what it reads is kept current
  }, [playing, store, start, end])

  // Paused, by its button or by the page: it stands where it had come to, before anything is seen or said of it.
  const wasPlaying = useRef(playing)
  useLayoutEffect(() => {
    if (wasPlaying.current && !playing && store.read() !== null) stand(store.read())
    wasPlaying.current = playing
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- told as it stops, once
  }, [playing])

  const go = (moment: number) => {
    if (!playing) return stand(moment)
    at.current = Math.max(start, Math.min(end, moment))
    store.set(at.current)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) setPlaying(!playing)
      return
    }
    const now = playing ? at.current : (settled(stands) ?? end)
    const next = (way: 1 | -1) => beside(store.points(), now, way, start, end) ?? now + (way * length) / 100
    const goes: Record<string, () => number> = {
      ArrowRight: () => next(1),
      ArrowUp: () => next(1),
      ArrowLeft: () => next(-1),
      ArrowDown: () => next(-1),
      PageUp: () => now + length / 10,
      PageDown: () => now - length / 10,
      Home: () => start,
      End: () => end,
    }
    const to = goes[event.key]
    if (!to) return
    event.preventDefault()
    go(Math.max(start, Math.min(end, to())))
  }
  // Wherever the pointer lets go of it: a drag may end anywhere on the page.
  const hold = () => {
    if (held.current) return
    held.current = true
    halt()
    const ends = new AbortController()
    const letGo = () => {
      ends.abort()
      held.current = false
      latest.current.letGo()
    }
    window.addEventListener('pointerup', letGo, { signal: ends.signal })
    window.addEventListener('pointercancel', letGo, { signal: ends.signal })
  }

  return (
    <div ref={root} role="group" aria-label={name ?? words.playback} {...dataAttributes(rest)} className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      <IconButton label={playing ? words.pause : words.play} icon={playing ? <Pause /> : <Play />} onClick={() => setPlaying(!playing)} />
      <div className="relative h-5 min-w-40 flex-1">
        <div className={TRACK}>
          <span aria-hidden className={cn(FILL, 'inset-x-0 origin-left scale-x-(--played) rounded-none')} />
        </div>
        {/* As wide as the way its thumb goes: a thumb's width in all from the track's ends, where the browser puts its own. */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 right-4 translate-x-[calc(var(--played)*100%)]">
          <span data-thumb="" className={DRAWN_THUMB} />
        </span>
        <input
          ref={setHandle}
          id={id}
          type="range"
          min={start}
          max={start + length}
          step="any"
          aria-label={words.playedMoment}
          onChange={(event) => {
            const moment = Number(event.target.value)
            // By a screen reader's own command, no hand holds it.
            if (!held.current) return go(moment)
            at.current = moment
            store.set(settled(moment))
          }}
          onKeyDown={onKeyDown}
          onPointerDown={hold}
          className={RANGE}
        />
      </div>
      <span ref={said} aria-hidden className="text-right text-sm tabular-nums text-foreground" style={{ minWidth: `${Math.max(text(start).length, text(end).length)}ch` }} />
      {speeds.length > 1 && (
        <SegmentedControl
          size="sm"
          aria-label={words.speed}
          options={speeds.map((each) => ({ value: String(each), label: words.speedTimes(formatNumber(each, Number.isInteger(each) ? 0 : 1)) }))}
          value={String(speed)}
          onChange={(chosen) => setSpeed(Number(chosen))}
        />
      )}
    </div>
  )
}
