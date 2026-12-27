// The moment a day is played to (Playback), for the charts and the rows of its ChartGroup: a store of its own, written at
// each frame, which renders nothing. A chart draws itself again by hand (chart-played.ts), a row is lit by an attribute
// (row-moment.ts); what renders is told four times a second (usePlayedMoment).
import { useContext, useSyncExternalStore } from 'react'

import { ChartGroupContext } from './chart-group.js'
import { createSource, slowed } from './source.js'
import type { Source } from './source.js'

/** The moment played, in milliseconds (or a step of a FanChart): `null` while all of it is shown. */
export interface PlayedStore extends Source<number | null> {
  set: (moment: number | null) => void
  /** The same moment, told less often: for what renders. */
  slowly: Source<number | null>
  /** The moments of the finest of the charts, in order: the playback goes from one to the next. */
  points: () => readonly number[]
  /** Has a chart's moments among them. Returns what takes them away. */
  follow: (moments: () => readonly number[]) => () => void
  /** For how long a row of a moment alone stays lit, in the time that is played. */
  stay: number
}

/** How often what renders is told, in milliseconds. */
const SLOWLY = 250

/** How far apart moments are, one from the next: none tells of the finest chart where it has fewer than two. */
const stepBetween = (moments: readonly number[]) => (moments.length < 2 ? Number.POSITIVE_INFINITY : (moments[moments.length - 1] - moments[0]) / (moments.length - 1))

export function createPlayed(): PlayedStore {
  const played = createSource<number | null>(null)
  const charts = new Set<() => readonly number[]>()
  return {
    ...played,
    slowly: slowed(played, SLOWLY),
    points: () =>
      [...charts].map((moments) => moments()).reduce<readonly number[]>((finest, moments) => (stepBetween(moments) < stepBetween(finest) ? moments : finest), []),
    follow: (moments) => {
      charts.add(moments)
      return () => {
        charts.delete(moments)
      }
    },
    stay: 0,
  }
}

const NEVER = () => () => {}
const NONE = () => null

/**
 * The moment a `Playback` has come to, in the `ChartGroup` around: in milliseconds, `null` while all of it is shown. Told
 * four times a second at most, for the figures of a page ("so far that day"); the charts follow it by themselves.
 */
export function usePlayedMoment(): number | null {
  const slowly = useContext(ChartGroupContext)?.played.slowly
  return useSyncExternalStore(slowly?.subscribe ?? NEVER, slowly?.read ?? NONE, NONE)
}

/**
 * Among *points* in order, within a period: the last at or before a moment (*way* 0), the one before it (−1) or the one
 * after it (1). None where the charts have no points there.
 */
export function beside(points: readonly number[], moment: number, way: -1 | 0 | 1, from: number, to: number): number | null {
  const within = points.filter((point) => point >= from && point <= to)
  const found = way === 1 ? within.find((point) => point > moment) : within.findLast((point) => (way === 0 ? point <= moment : point < moment))
  return found ?? (within.length === 0 || way === 0 ? null : way === 1 ? to : from)
}

const DAY = 86_400_000
const HOUR = 3_600_000

interface Period {
  from: number
  to: number
  timeZone: string
  locale: string
  hourCycle: Intl.DateTimeFormatOptions['hourCycle']
}

/**
 * How a moment of a period is written: its time of day where it is within a day, its day where its ends are whole days
 * apart (an hour more or less, over a change of clock), else both. To the second in a period of less than half an hour.
 */
export function periodText({ from, to, timeZone, locale, hourCycle }: Period): (t: number) => string {
  const day = new Intl.DateTimeFormat(locale, { timeZone, day: '2-digit', month: 'short', year: 'numeric' })
  const over = (to - from) % DAY
  const [oneDay, daily] = [day.format(from) === day.format(to), to > from && (over <= HOUR || over >= DAY - HOUR)]
  if (daily && !oneDay) return (t) => day.format(t)
  const time = new Intl.DateTimeFormat(locale, {
    timeZone,
    ...(oneDay ? {} : { day: '2-digit', month: 'short' }),
    hour: '2-digit',
    minute: '2-digit',
    second: to - from < HOUR / 2 ? '2-digit' : undefined,
    hourCycle,
  })
  return (t) => time.format(t)
}
