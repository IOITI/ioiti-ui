import { createContext, useLayoutEffect, useMemo, useState } from 'react'

import { differenceBetween } from '../lib/figure.js'
import type { Difference } from '../lib/figure.js'
import { answersAnother } from '../lib/live-rows.js'
import { DEFAULT_LOCALE, numberSymbolsOf } from '../lib/locale.js'
import { kitFor } from '../lib/messages.js'
import { listenAbsence } from '../lib/watched-time.js'
import { useFormat, useLocale, useMessages } from './locale-context.js'

// By how much a figure changed while one was away: said once, in place of the line under it, for the time to read it. Its tab
// hidden for a minute or more, what was on it then is what was last seen; the figure drawn once back, or by the first answer
// after it, is what it is compared with.

/** A figure as it is drawn, and of which answer it is. */
export interface DrawnFigure {
  text: string
  /** Of an earlier answer, kept while the one asked for comes. */
  earlier: boolean
  /** When its answer came; undefined where nothing tells. */
  at: number | null | undefined
}

/** Told of a tile's figure each time it is drawn, or answered again. */
export const DrawnFigureContext = createContext<((figure: DrawnFigure) => void) | null>(null)

/** What a tile says of its figure once back. */
export interface Moved {
  /** "+€310.20 since 14:02". */
  words: string
  /** The difference in it: "+€310.20". */
  difference: string
  way: 1 | -1
}

/** How long it is said, in milliseconds: the time to read a row of them. */
export const SAID_MS = 8_000

/** The difference, since when, and when it was read. */
interface Change extends Difference {
  since: number
  at: number
}

/** The difference between two texts of a figure, each read and written in *locale*. */
function compared(from: string, to: string, locale: string): Difference | null {
  const { number } = kitFor(locale)
  return differenceBetween(from, to, numberSymbolsOf(locale).decimal, (value, decimals, useGrouping) =>
    number(value, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping }),
  )
}

/** What was seen last, and what is told of it. *say* is given the change, and null once it is over. */
function sinceSeen(say: (change: Change | null) => void) {
  let locale = DEFAULT_LOCALE
  let last: DrawnFigure | null = null
  /** What was on the page as it was left; since when, once back. */
  let seen: { text: string; since: number | null } | null = null
  let told = false
  let pointed = false
  let over = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const forget = () => {
    seen = null
    clearTimeout(timer)
    if (told) say(null)
    told = false
  }
  const end = () => {
    over = true
    if (!pointed) forget()
  }
  const tell = (text: string) => {
    const change = seen && seen.since !== null ? compared(seen.text, text, locale) : null
    if (!change || !seen || seen.since === null) return forget()
    if (!told) {
      over = false
      clearTimeout(timer)
      timer = setTimeout(end, SAID_MS)
    }
    told = true
    say({ ...change, since: seen.since, at: Date.now() })
  }

  return {
    /** The language its figure is written in. */
    speaks: (tag: string) => {
      locale = tag
    },
    drawn: (figure: DrawnFigure) => {
      const before = last
      last = figure
      // Away, or never: what is drawn meanwhile is compared once back.
      if (!before || !seen || seen.since === null) return
      if (answersAnother(figure, before)) forget()
      else if (figure.text !== before.text) tell(figure.text)
      // The first answer since, and it says the same.
      else if (figure.at !== before.at && !told) forget()
    },
    /** Pointed at, it stays: it is being read. */
    point: (on: boolean) => {
      pointed = on
      if (!on && over && told) forget()
    },
    absent: {
      left: () => {
        forget()
        seen = last && { text: last.text, since: null }
      },
      back: (since: number | null) => {
        if (!seen || !last || since === null) return forget()
        seen.since = since
        if (last.text !== seen.text) tell(last.text)
        // Nothing would tell the first answer from what the reader asks for next.
        else if (last.at === undefined) forget()
      },
    },
    stop: () => {
      clearTimeout(timer)
      seen = null
      told = false
    },
  }
}

/**
 * By how much a tile's figure changed while its tab was hidden, for the time to read it. `drawn` goes to the figure
 * (`DrawnFigureContext`), `point` to the tile's own pointer.
 */
export function useSinceSeen(): { moved: Moved | null; drawn: (figure: DrawnFigure) => void; point: (on: boolean) => void } {
  const { locale, hourCycle } = useLocale()
  const { formatDateTime } = useFormat()
  const words = useMessages().status
  const [change, setChange] = useState<Change | null>(null)
  const [figure] = useState(() => sinceSeen(setChange))
  useLayoutEffect(() => figure.speaks(locale), [figure, locale])
  useLayoutEffect(() => {
    const stop = listenAbsence(figure.absent)
    return () => {
      stop()
      figure.stop()
    }
  }, [figure])

  const moved = useMemo(() => {
    if (!change) return null
    const { since, at, way, by, written, points } = change
    const left = new Date(since)
    // The reader's own clock: it is when they left, whatever the figure tells of.
    const time =
      left.toDateString() === new Date(at).toDateString()
        ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle }).format(left)
        : formatDateTime(left.toISOString(), Intl.DateTimeFormat().resolvedOptions().timeZone, false)
    const figure = `${way > 0 ? '+' : '\u2212'}${written}`
    const difference = points ? words.inPoints({ figure, count: by }) : figure
    return { words: words.movedSince({ difference, time }), difference, way }
  }, [change, locale, hourCycle, formatDateTime, words])
  return { moved, drawn: figure.drawn, point: figure.point }
}
