import { Fragment, useContext, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'

import { toneOf } from '../lib/format.js'
import type { HealthStatus } from '../lib/health.js'
import { blocksOf, LAST, STEP } from '../lib/in-turn.js'
import { isMotionReduced } from '../lib/motion.js'
import type { SignTone, StatusTone } from '../lib/tones.js'
import { cn } from '../lib/utils.js'
import { useDescribeError } from './error-context.js'
import { AskedAgainContext, EarlierContext, FreshnessContext, StaleContext, useFreshness, useStale } from './freshness-context.js'
import { Glides } from './Glides.js'
import { useFormat, useMessages } from './locale-context.js'
import { MovingFigure } from './MovingFigure.js'
import { PanelBodyContext } from './panel-body-context.js'
import { Region } from './Region.js'
import { Alert, AlertDescription, AlertTitle } from './ui/alert.js'
import { AnimatedNumber } from './ui/animated-number.js'
import { Badge } from './ui/badge.js'
import { Button } from './ui/button.js'
import { Skeleton } from './ui/skeleton.js'
import { Unfold } from './Unfold.js'

const HEALTH_TONE: Record<HealthStatus, StatusTone> = {
  ok: 'success',
  warning: 'warning',
  down: 'danger',
  unknown: 'neutral',
  disabled: 'neutral',
}

// A state's word in the catalogue (`status`).
const HEALTH_WORD = {
  ok: 'healthOk',
  warning: 'healthWarning',
  down: 'healthDown',
  unknown: 'healthUnknown',
  disabled: 'healthDisabled',
} as const satisfies Record<HealthStatus, string>

/** The props of `StatusBadge`. */
export interface StatusBadgeProps {
  /** The state it shows, in its tone and with its word. */
  status: HealthStatus
  /** Another word for it than the provider's language's. */
  label?: string
}

/**
 * A state: always a word next to the colour, never the colour alone; the provider's language's ("Up", "Degraded",
 * "Down", "Unknown", "Disabled") unless `label` says another.
 */
export function StatusBadge({ status, label }: StatusBadgeProps) {
  const words = useMessages().status
  return (
    <Badge tone={HEALTH_TONE[status]} dot={status !== 'disabled'}>
      {label ?? words[HEALTH_WORD[status]]}
    </Badge>
  )
}

const TONE_TEXT: Record<SignTone, string> = {
  positive: 'text-positive',
  negative: 'text-negative',
  neutral: 'text-foreground/80',
}

/** The props of `SignedValue`. */
export interface SignedValueProps {
  value: number | null | undefined
  kind: 'money' | 'percent'
  /** For money: the currency's code (EUR by default). */
  currency?: string | null
  className?: string
  /**
   * The digits that changed move, up as the value rises and down as it falls: for a figure that changes in front of the user.
   * By itself as the value of a `KpiTile` or of a `KpiStrip` whose own do.
   */
  animate?: boolean
  /**
   * The figure is old: what sends it stopped (a live result no longer published). It is muted, as `LiveValue`
   * mutes one, its sign telling a gain from a loss still, and a screen reader hears that it is stale. By itself in a
   * `QueryState` that says how often it asks (`every`).
   */
  stale?: boolean
  /** The word a screen reader hears for a stale figure; the provider's language's by default ("stale"). */
  staleLabel?: string
}

/**
 * A gain or a loss, a change: signed, so the sign carries the meaning and the colour repeats it. Written as the
 * provider's locale writes an amount or a percentage ("+€12.40"; "+12,40 €" in French).
 */
export function SignedValue({
  value,
  kind,
  currency,
  className,
  animate,
  stale: givenStale,
  staleLabel: givenStaleLabel,
}: SignedValueProps) {
  const { formatMoney, formatPercent } = useFormat()
  const { stale, says } = useStale(givenStale)
  const words = useMessages().status
  const staleLabel = givenStaleLabel ?? words.stale
  const text = kind === 'money' ? formatMoney(value, currency ?? 'EUR', true) : formatPercent(value, true)
  const tone = stale ? 'text-muted-foreground' : TONE_TEXT[toneOf(value)]
  const said = says && <span className="sr-only"> ({staleLabel})</span>
  if (animate && typeof value === 'number' && Number.isFinite(value)) {
    // The number first in both cases: it is not drawn again, the change it was making lost, as it goes stale.
    return (
      <>
        <AnimatedNumber value={value} text={text} className={cn('whitespace-nowrap', tone, className)} />
        {said}
      </>
    )
  }
  return (
    // On one line: a line may break between a sign and a currency, and "+" stood alone over its "€5.00" in a narrow cell.
    <span className={cn('whitespace-nowrap tabular-nums transition-colors duration-300', tone, className)}>
      {animate === false ? text : <MovingFigure>{text}</MovingFigure>}
      {said}
    </span>
  )
}

/**
 * What QueryState reads of a query, by its shape alone: TanStack Query's result is one as it is, and so is any
 * other library's that says the same.
 */
export interface QueryLike<T = unknown> {
  /** Nothing has arrived yet. */
  isPending: boolean
  /** Why the last fetch failed, or nothing. */
  error: unknown
  /** What arrived; `undefined` until something did. */
  data: T | undefined
  /** What is shown is an earlier answer, kept while the one asked for comes (TanStack Query's `placeholderData`). */
  isPlaceholderData?: boolean
  /** Asks again: offered as "Try again" where the fetch failed. */
  refetch?: () => unknown
  /** When the last answer came, in milliseconds, 0 before the first: what tells how fresh the data is (`every`, `Freshness`). */
  dataUpdatedAt?: number
  /** It would ask again and cannot: the browser is offline (TanStack Query waits then, and fails nothing). */
  isPaused?: boolean
}

/** A tuple of queries, each by the data it holds (QueryState's `queries`). */
export type QueriesOf<T> = { readonly [K in keyof T]: QueryLike<T[K]> }

/** The props of `QueryState`. */
export interface QueryStateProps<T = unknown> {
  /**
   * The query whose content it shows, read by its shape: nothing yet, failed, refreshing (what is there dimmed while
   * the next answer comes), and its data handed to `children` when they are a function.
   */
  query?: QueryLike<T>
  /**
   * Several queries shown as one: waiting until each has its data, failed when any failed (the first failure said),
   * dimmed while any is refreshing; their data handed to `children` as a tuple, in their order.
   */
  queries?: QueriesOf<T>
  /**
   * How often the query is asked again, in milliseconds: its own `refetchInterval` (the longest, for several), `false`
   * while it is not. Once two answers are missing, the figures it holds are muted and said stale by themselves
   * (`SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`, unless their own `stale` says
   * otherwise), and a `Freshness` in it says how old they are. As answers come, the digits that changed move in the tiles,
   * the strips and the headline of a `LiveLineChart` (their `animate`).
   */
  every?: number | false
  /** Nothing has arrived yet: the skeleton is shown. The state given by hand, where no `query` is. */
  isPending?: boolean
  /** Why the data could not be had. The state given by hand, where no `query` is. */
  error?: Error | null
  /** There is data from an earlier fetch: keep showing it and report the failure above it. */
  hasData?: boolean
  /** What stands in the content's place while nothing has arrived: a block of the page's width by default. */
  skeleton?: ReactNode
  /** What is shown instead of the content when the data holds nothing (an empty list): the page's words, an EmptyState. */
  empty?: ReactNode
  /** Whether the data holds nothing, where it is not a list (`{ items: [] }`): `empty` is then shown. */
  isEmpty?: (data: T) => boolean
  /** What it shows once the data is there. A function is handed the data, never undefined (a tuple for `queries`). */
  children: ReactNode | ((data: T) => ReactNode)
  /**
   * The classes of the box its parts are in: `contents` by default, which lays nothing out. In a column spaced by its
   * children's margins (`space-y-*`), a box of its own, which the column's margin reaches: `flex flex-col gap-6`.
   * Given with the states given by hand, it draws that box around them too.
   */
  className?: string
}

const REVEAL = 'animate-reveal'

/** *element* fades in (the motion's `animate-reveal`), then keeps no trace of it. */
function reveal(element: Element) {
  if (element.classList.contains(REVEAL)) return
  element.classList.add(REVEAL)
  const done = (event: Event) => {
    if (event.target !== element) return // one of its own children's animations
    element.classList.remove(REVEAL)
    if (element instanceof HTMLElement) element.style.animationDelay = ''
    element.removeEventListener('animationend', done)
    element.removeEventListener('animationcancel', done)
  }
  element.addEventListener('animationend', done)
  element.addEventListener('animationcancel', done)
}

/** *blocks* fade in one after the other, as a page's do; the fifth and those after it together. */
function revealInTurn(blocks: Element[]) {
  // What lays nothing out, or only holds others, is what it holds.
  const [only] = blocks
  const each = blocks.length === 1 && only.parentElement ? blocksOf(only.parentElement).filter((block) => only.contains(block)) : blocks
  ;(each.length > 0 ? each : blocks).forEach((block, index) => {
    if (block instanceof HTMLElement && !isMotionReduced()) block.style.animationDelay = index ? `${Math.min(index, LAST) * STEP}ms` : ''
    reveal(block)
  })
}

/**
 * While *waiting*, watches the element the skeleton is in: what is put there as the skeleton's *marker* leaves
 * it, in the same commit, fades in. Nothing wraps it: the page's own spacing (a column's gaps and margins, a
 * grid's cells) applies to it as it arrives as to what was there from the start.
 */
function useRevealOfWhatReplaces(marker: RefObject<HTMLTemplateElement | null>, waiting: boolean) {
  const unmounted = useRef(false)
  // Declared first: on unmount its cleanup runs first, and the watch below then ends with nothing revealed.
  useLayoutEffect(() => {
    unmounted.current = false
    return () => {
      unmounted.current = true
    }
  }, [])
  useLayoutEffect(() => {
    const node = marker.current
    const parent = waiting ? node?.parentNode : null
    if (!node || !parent || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver((records) => void handle(records))
    /** Reveals what replaced the skeleton, once its marker left; false while it waits still. */
    function handle(records: MutationRecord[]): boolean {
      // A change of another part of the page: this skeleton still waits.
      if (!records.some((record) => Array.from(record.removedNodes).includes(node!))) return false
      observer.disconnect()
      revealInTurn(records.flatMap((record) => Array.from(record.addedNodes)).filter((added) => added instanceof Element && added.isConnected) as Element[])
      return true
    }
    observer.observe(parent, { childList: true })
    return () => {
      if (unmounted.current) {
        observer.disconnect()
        return
      }
      // The wait ended: what replaces the skeleton is in the page already (React puts a component's children
      // before its effects end), and its records wait to be read. Else the watch's own callback reads them.
      if (!handle(observer.takeRecords())) window.setTimeout(() => observer.disconnect(), 1000)
    }
  }, [marker, waiting])
}

/** How long the parts of a QueryState take to dim, or to clear, in milliseconds: `duration-200`, and a frame or two. */
const DIMMING_MS = 240

/**
 * The parts of *box* dim, and clear, in a fade: a quick answer is no blink. For that time alone they take the transition of
 * their strength (`data-dimming`), over one of their own, which they have again after. Nothing is drawn again for it.
 */
function useDimming(box: RefObject<HTMLElement | null>, dimmed: boolean) {
  const was = useRef(dimmed)
  useLayoutEffect(() => {
    if (was.current === dimmed) return
    was.current = dimmed
    const element = box.current
    if (!element) return
    element.setAttribute('data-dimming', '')
    const timer = setTimeout(() => element.removeAttribute('data-dimming'), DIMMING_MS)
    return () => clearTimeout(timer)
  }, [box, dimmed])
}

const DIMMING = 'data-dimming:*:transition-opacity data-dimming:*:duration-200 data-dimming:*:ease-fast'

/**
 * Loading and failure states shared by the pages. Given a query (or several), it reads their states from them and
 * hands their data to its children; or the states are given by hand. A failed refresh never blanks what is on screen,
 * and a query's earlier answer is dimmed (and said busy) while the next comes. What arrives where a skeleton was
 * fades in (animate-reveal); what is there from the start is shown as it is. Its box lays nothing out unless the page
 * gives it classes that do (`className`): what it shows keeps its place among the page's (a column's gaps, a grid's
 * cells). Its failures are said in the provider's language, the error itself as the application says it
 * (IoitiProvider's `describeError`).
 */
export function QueryState<const T = unknown>({
  query,
  queries,
  every,
  isPending = false,
  error: givenError = null,
  hasData: givenData = false,
  skeleton,
  empty,
  isEmpty,
  children,
  className,
}: QueryStateProps<T>) {
  const words = useMessages().status
  const describe = useDescribeError()
  const asked: readonly QueryLike[] | null = query ? [query] : queries ? (queries as unknown as readonly QueryLike[]) : null
  const failed = asked ? asked.filter((each) => each.error != null) : []
  const error: unknown = asked ? (failed[0]?.error ?? null) : givenError
  const hasData = asked ? asked.every((each) => each.data !== undefined) : givenData
  const waiting = asked ? !hasData && error == null && asked.some((each) => each.isPending) : isPending && !hasData
  const refreshing = asked !== null && hasData && asked.some((each) => each.isPlaceholderData)
  const marker = useRef<HTMLTemplateElement>(null)
  useRevealOfWhatReplaces(marker, waiting)
  const box = useRef<HTMLDivElement>(null)
  useDimming(box, refreshing)
  // What it tells the figures it holds; what is told around it, where it asks nothing again.
  const asksAgain = asked !== null && Boolean(every)
  const fresh = useFreshness(asksAgain ? { queries: asked, every } : undefined)
  const [askedAgain, setAskedAgain] = useState(asksAgain)
  if (asksAgain && !askedAgain) setAskedAgain(true)
  const staleAround = useContext(StaleContext)
  const earlierAround = useContext(EarlierContext)

  const data = (query ? query.data : asked?.map((each) => each.data)) as T
  const holdsNothing = hasData && (isEmpty ? isEmpty(data) : query !== undefined && Array.isArray(data) && data.length === 0)
  const retry = failed.some((each) => each.refetch)
    ? () => {
        for (const each of failed) each.refetch?.()
      }
    : undefined

  const showsEmpty = holdsNothing && empty !== undefined
  // From none to some, or back: what comes fades in too.
  const showedEmpty = useRef({ waiting, showsEmpty })
  useLayoutEffect(() => {
    const before = showedEmpty.current
    showedEmpty.current = { waiting, showsEmpty }
    if (!waiting && !before.waiting && before.showsEmpty !== showsEmpty && box.current) revealInTurn([...box.current.children])
  }, [waiting, showsEmpty])
  // Its box lays nothing out: the panel it is in glides to the height of what comes.
  const panel = useContext(PanelBodyContext)
  const glides = <Glides key="glides" box={panel} of={waiting ? 'skeleton' : showsEmpty ? 'empty' : 'data'} />

  const content = waiting ? (
    <>
      {glides}
      {/* Where the skeleton is, never shown (a template is allowed in a table's rows and a list too). */}
      <template key="marker" ref={marker} />
      <Fragment key="skeleton">{skeleton ?? <Skeleton className="h-40 w-full rounded-2xl" />}</Fragment>
    </>
  ) : (
    <>
      {glides}
      {/* A refresh that fails: said above what is there, which makes room for it. */}
      <Unfold key="error">
        {error != null && (
          <Alert
            tone="danger"
            role="alert"
            action={
              retry && (
                <Button variant="outline" size="sm" onClick={retry}>
                  {words.tryAgain}
                </Button>
              )
            }
          >
            <AlertTitle>{hasData ? words.refreshFailed : words.loadFailed}</AlertTitle>
            <AlertDescription>{describe(error)}</AlertDescription>
          </Alert>
        )}
      </Unfold>
      {hasData && (
        <Region key="data">{showsEmpty ? empty : typeof children === 'function' ? children(data) : children}</Region>
      )}
    </>
  )
  // The states given by hand: as before, nothing around what it shows, unless the page asks for a box.
  if (!asked && className === undefined) return content
  // A query's: one box, there in every state so that nothing in it is drawn again when the state changes (a table's
  // paging, a chart's zoom), and that dims its parts while the next answer comes. It lays nothing out (`contents`)
  // unless the page's classes give it another display, which drops `contents` as they merge.
  return (
    <div ref={box} className={cn('contents', DIMMING, className, refreshing && '*:opacity-60')} aria-busy={refreshing || undefined}>
      <FreshnessContext value={fresh}>
        <EarlierContext value={refreshing || earlierAround}>
          <AskedAgainContext value={askedAgain}>
            <StaleContext value={every ? fresh !== null && fresh.stale && 'say' : staleAround}>{content}</StaleContext>
          </AskedAgainContext>
        </EarlierContext>
      </FreshnessContext>
    </div>
  )
}
