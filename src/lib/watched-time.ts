// Time as a page is watched. While its tab is hidden it stands still: a page stops asking its server then (TanStack Query
// polls the tab shown only), and what it waits for is waited for anew once the tab is shown again. Away for a minute or more,
// one has lost sight of it: what moved since is told once one is back (since-seen.ts).
import { listenNow, nowOf } from './now.js'

const SECOND = 1000

let hiddenAt: number | null = null
let shownAt = 0

/** Reads whether the tab is shown, as it changes. */
function look(): void {
  if (document.visibilityState === 'hidden') hiddenAt ??= Date.now()
  else if (hiddenAt !== null) {
    hiddenAt = null
    shownAt = Date.now()
  }
}

/** The time now to the second, or the one at which the tab was hidden while it is. */
export function watchedNow(): number {
  // The second's clock runs slowly in a hidden tab: behind the moment the tab was shown again, until it is read next.
  return hiddenAt ?? Math.max(nowOf(SECOND), shownSince())
}

/** Since when the tab is shown: 0 where it was never hidden, or where the clock was set back since. */
export function shownSince(): number {
  return shownAt > Date.now() ? 0 : shownAt
}

/** What is told as the tab is left and come back to. */
export interface Absent {
  /** The tab is hidden: what it shows now is what was last seen. */
  left: () => void
  /** It is shown again: since when it was hidden, in milliseconds, or null where that is less than a minute. */
  back: (since: number | null) => void
}

/** Away for less than this, one has not lost sight of the page. */
const AWAY = 60 * SECOND

const watching = new Set<() => void>()
const absent = new Set<Absent>()

/** The tab hidden or shown: read once, then told to all, those that watch the time and those that wait for a return. */
function turned(): void {
  const since = hiddenAt
  look()
  for (const listener of [...watching]) listener()
  if (since === null && hiddenAt !== null) for (const each of [...absent]) each.left()
  if (since !== null && hiddenAt === null) {
    const long = Date.now() - since >= AWAY ? since : null
    for (const each of [...absent]) each.back(long)
  }
}

function listenTurns<T>(all: Set<T>, one: T): () => void {
  look()
  if (watching.size + absent.size === 0) document.addEventListener('visibilitychange', turned)
  all.add(one)
  return () => {
    all.delete(one)
    if (watching.size + absent.size === 0) document.removeEventListener('visibilitychange', turned)
  }
}

/** Tells *listener* each second, and as the tab is hidden or shown. Returns how to stop. */
export function listenWatched(listener: () => void): () => void {
  // One of its own for each: the same function may be given twice.
  const told = () => listener()
  const stops = [listenTurns(watching, told), listenNow(SECOND, listener)]
  return () => stops.forEach((stop) => stop())
}

/** Tells *one* as the tab is hidden, then as it is shown again. Returns how to stop. */
export const listenAbsence = (one: Absent): (() => void) => listenTurns(absent, one)
