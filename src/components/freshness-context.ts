import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { devWarn } from '../lib/dev.js'
import { freshnessOf } from '../lib/freshness.js'
import type { FreshnessState } from '../lib/freshness.js'
import { nowOf } from '../lib/now.js'
import { listenWatched, shownSince, watchedNow } from '../lib/watched-time.js'
import type { QueryLike } from './status.js'

/**
 * What tells how fresh a page's figures are: what it polls (`query` or `queries`, and `every`), or what it listens to
 * (`connected`, `at`).
 */
export interface FreshnessSource {
  /** The query it asks again, read by its shape: TanStack Query's result as it is (its `dataUpdatedAt`). */
  query?: QueryLike
  /** Several, followed as one: as fresh as the oldest of their answers, failed when any failed or waits for the network. */
  queries?: readonly QueryLike[]
  /**
   * How often an answer is expected, in milliseconds: the query's own `refetchInterval` (the longest, for several), or
   * the pace of a stream that has one. `false` while nothing is asked again: nothing is said then.
   */
  every?: number | false
  /** When the last answer came, where there is no query: the moment it arrived here, not the one its server wrote on it. */
  at?: Date | number | string | null
  /** Whether a stream is open (`useEventStream`'s `connected`): one that closes is cut off, one that opens has answered. */
  connected?: boolean
  /** The state itself, where the application knows it (its server tells it of its own source): nothing is counted then. */
  state?: FreshnessState
}

/** How fresh what is followed is. */
export interface FreshnessReading {
  /** `live`, `late` (two answers missed), `cut` (six missed, a failure, a stream closed), or `waiting`: nothing claimed yet. */
  state: FreshnessState
  /** When the last answer came, in milliseconds; null before the first. */
  at: number | null
  /** Whether the figures it gave are old: late or cut off. */
  stale: boolean
}

/** What a QueryState that asks again (`every`) tells what it holds. */
export const FreshnessContext = createContext<FreshnessReading | null>(null)

/**
 * Whether what a QueryState holds is of an earlier answer, kept while the one asked for comes: the rows that take the place
 * of a live list's then are what the reader asked for, no news.
 */
export const EarlierContext = createContext(false)

/**
 * What a figure is told by what holds it: that it is old, to say itself (`say`), or that it is and has been said (`said`: a
 * tile says it of the figures in it). Apart from the reading, which changes at each answer: a figure is drawn again only as
 * it goes old, or comes back.
 */
export const StaleContext = createContext<false | 'say' | 'said'>(false)

/**
 * Whether what a QueryState holds is asked again and again (`every`), or was: the last answer of a job that ends comes as
 * nothing more is asked. Apart from the reading too, for the same reason.
 */
export const AskedAgainContext = createContext(false)

/** Whether the figures that a tile, a strip, a chart's headline hold move as they change, as it says (`useMoves`). */
export const MovesContext = createContext<boolean | undefined>(undefined)

/** Whether figures move as they change: as what holds them is told (`animate`), else where they are asked again and again. */
export function useMoves(own: boolean | undefined): boolean {
  const around = useContext(MovesContext)
  const asked = useContext(AskedAgainContext)
  return own ?? around ?? asked
}

/** Whether a figure is old, by its own `stale` first, then by what holds it; and whether it says so to a screen reader. */
export function useStale(own: boolean | undefined): { stale: boolean; says: boolean } {
  const around = useContext(StaleContext)
  if (own !== undefined) return { stale: own, says: own }
  return { stale: around !== false, says: around === 'say' }
}

/** The moment *at* says, in milliseconds; null where it says none. */
function momentOf(at: FreshnessSource['at']): number | null {
  const time = at instanceof Date ? at.getTime() : typeof at === 'string' ? Date.parse(at) : at
  return typeof time === 'number' && time > 0 ? time : null
}

/** The oldest of the queries' last answers; null while one has none yet. */
function oldestOf(queries: readonly QueryLike[]): number | null {
  const answers = queries.map((query) => query.dataUpdatedAt ?? 0)
  return momentOf(answers.length > 0 ? Math.min(...answers) : null)
}

const SECOND = 1000

/** What was last given, and what is known from it. */
interface Followed {
  every: number | undefined
  /** Since when an answer is waited for at this pace. */
  since: number
  connected: boolean | undefined
  /** When the stream last opened. */
  openedAt: number | null
  /** When the last answer came: kept while another is asked for (another page of a list has none of its own yet). */
  answeredAt: number | null
  /** A fetch failed, and none has answered since: one that asks again after a first failure forgets its error meanwhile. */
  failed: boolean
}

type Given = Pick<Followed, 'every' | 'connected' | 'answeredAt' | 'failed'>

function follow(before: Followed, given: Given, now: number): Followed {
  const answers = given.answeredAt !== null && given.answeredAt !== before.answeredAt
  const after: Followed = {
    every: given.every,
    since: given.every === before.every ? before.since : now,
    connected: given.connected,
    openedAt: given.connected && !before.connected ? now : before.openedAt,
    answeredAt: given.answeredAt ?? before.answeredAt,
    failed: given.failed || (before.failed && !answers),
  }
  const same = (Object.keys(after) as (keyof Followed)[]).every((each) => after[each] === before[each])
  return same ? before : after
}

const nothing = () => () => {}

/**
 * How fresh what is followed is (`Freshness` draws it): `live` while its answers come, `late` once two of them did not,
 * `cut` after six, a failure, no network or a stream closed. Time spent with the tab hidden is not counted. Without a
 * source, what the QueryState around it tells (its `every`), or null where none does: what an application's own figure
 * mutes itself by.
 */
export function useFreshness(source?: FreshnessSource): FreshnessReading | null {
  const around = useContext(FreshnessContext)
  const { query, queries, at: givenAt, connected, every: pace, state: known } = source ?? {}
  const every = pace || undefined
  const polled = query ? [query] : queries
  // A query with data that says no moment for it cannot be followed.
  const untold = polled !== undefined && every !== undefined && polled.some((each) => each.data !== undefined && each.dataUpdatedAt === undefined)
  const followed = source !== undefined && !untold && (known ?? every ?? connected) !== undefined
  const lacks = source !== undefined && !followed && pace !== false
  useEffect(() => {
    if (lacks) devWarn('freshness-untold')
  }, [lacks])

  const now = nowOf(SECOND)
  const given: Given = {
    every,
    connected,
    // Read only where it is followed: TanStack Query draws a page again at each answer once it reads their moment.
    answeredAt: polled ? (every === undefined ? null : oldestOf(polled)) : momentOf(givenAt),
    failed: polled !== undefined && polled.some((each) => each.error != null || each.isPaused === true),
  }
  const [before, setBefore] = useState<Followed>(() => ({ ...given, since: now, openedAt: connected ? now : null }))
  const seen = follow(before, given, now)
  if (seen !== before) setBefore(seen)

  // A stream not open yet has the time of a few seconds to be, and what came by an earlier one tells nothing of it.
  const opening = connected === false && seen.openedAt === null
  const at = Math.max(seen.answeredAt ?? 0, seen.openedAt ?? 0) || null
  const read = () =>
    known ??
    freshnessOf({
      at: opening ? null : at,
      every: every ?? (opening ? SECOND : undefined),
      failed: seen.failed || (connected === false && !opening),
      since: Math.max(seen.since, shownSince()),
      now: watchedNow(),
    })
  const state = useSyncExternalStore(followed && known === undefined ? listenWatched : nothing, read, read)

  const own = useMemo(() => ({ state, at, stale: state === 'late' || state === 'cut' }), [state, at])
  if (source === undefined) return around
  return followed ? own : null
}
