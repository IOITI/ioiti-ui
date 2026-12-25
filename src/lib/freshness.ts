// How fresh what a page shows is, told by when its last answer came. A page that asks its server again and again looks
// the same whether or not the server still answers: this is what tells them apart, pure (the page's own clock and what it
// follows are in src/components/freshness-context.ts).

/**
 * What is said of a page's figures: `live`, their answers come; `late`, two of them did not; `cut`, six did not, or what
 * gives them failed or closed; `waiting`, nothing is claimed yet (no first answer, or an old one while the next is asked
 * for).
 */
export type FreshnessState = 'waiting' | 'live' | 'late' | 'cut'

/** After how many answers missed a page's figures are late, then cut off. */
export const LATE_AFTER = 2
export const CUT_AFTER = 6

/** What is known of the answers a page waits for, its moments in milliseconds. */
export interface Answers {
  /** When the last one came; null before the first. */
  at: number | null
  /** How often one is expected; none where they come at no pace of their own (a stream that speaks when it has something to say). */
  every?: number
  /** What gives them failed, closed, or cannot be reached (no network). */
  failed?: boolean
  /** Since when they are waited for: the page opened, its tab shown again. An old answer shown meanwhile is late for nobody. */
  since: number
  now: number
}

export function freshnessOf({ at, every, failed = false, since, now }: Answers): FreshnessState {
  if (failed) return 'cut'
  if (!every) return at === null ? 'waiting' : 'live'
  const waited = (now - Math.max(at ?? since, since)) / every
  if (waited >= CUT_AFTER) return 'cut'
  if (at === null) return 'waiting'
  if ((now - at) / every < LATE_AFTER) return 'live'
  return waited >= LATE_AFTER ? 'late' : 'waiting'
}
