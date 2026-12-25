import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { AnimatedNumber } from './ui/animated-number.js'
import { StatCard } from './ui/stat-card.js'
import { useFreshness } from './freshness-context.js'
import { Freshness } from './Freshness.js'
import { IoitiProvider } from './IoitiProvider.js'
import { KpiStrip } from './KpiStrip.js'
import { KpiTile } from './KpiTile.js'
import { LiveValue } from './LiveValue.js'
import { QueryState, SignedValue } from './status.js'
import type { QueryLike } from './status.js'

const EVERY = 5_000

/** A query as TanStack Query gives one that answered at *at*. */
const answered = (at: number, given: Partial<QueryLike<number>> = {}): QueryLike<number> => ({
  isPending: false,
  error: null,
  data: 12.4,
  dataUpdatedAt: at,
  ...given,
})
const asked: QueryLike<number> = { isPending: true, error: null, data: undefined, dataUpdatedAt: 0 }

const dot = () => document.querySelector<HTMLElement>('[data-freshness]')
const state = () => dot()?.dataset.freshness
const ring = () => document.querySelector('[data-beat]')
/** Its animation ends: jsdom has no AnimationEvent, and React hears WebKit's former name then. */
const beatEnds = () => act(() => void ring()!.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true })))
/** What a screen reader is told, a moment after it is. */
const heard = () => {
  act(() => vi.advanceTimersByTime(60))
  return document.querySelector('[data-ioiti-announcer="polite"]')?.textContent
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const see = (visibility: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: visibility })
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}

beforeEach(() => {
  vi.useFakeTimers({ now: Date.parse('2026-12-25T10:00:00Z') })
})

afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState')
  document.querySelectorAll('[data-ioiti-announcer]').forEach((region) => (region.textContent = ''))
  vi.useRealTimers()
})

describe('a page that asks its server again and again', () => {
  it('is live while its answers come, says how old they are once two are missing, then that it is cut off', async () => {
    render(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(dot()).toHaveTextContent('Live')
    wait(9_000)
    expect(state()).toBe('live')

    wait(1_000)
    expect(state()).toBe('late')
    expect(dot()).toHaveTextContent(/^10 s ago/)
    wait(3_000)
    expect(dot()).toHaveTextContent(/^13 s ago/)
    expect(heard()).toBeFalsy()

    wait(17_000)
    expect(state()).toBe('cut')
    expect(screen.getByText('Cut off')).toHaveClass('text-warning')
    expect(dot()).toHaveTextContent(/30 s ago/)
    vi.useRealTimers()
    await expectAccessible(document.body)
  })

  it('is cut off as soon as its query waits for the network, which fails nothing, and until one answers', () => {
    const at = Date.now()
    const { rerender } = render(<Freshness query={answered(at)} every={60_000} />)
    wait(60_000)
    expect(state()).toBe('live')

    // Offline: TanStack Query asks nothing, says no error, and keeps what it has.
    rerender(<Freshness query={answered(at, { isPaused: true })} every={60_000} />)
    expect(state()).toBe('cut')
    expect(dot()).toHaveTextContent(/1 min ago/)

    // The network is back, its answer not yet.
    rerender(<Freshness query={answered(at, { isPaused: false })} every={60_000} />)
    expect(state()).toBe('cut')
    rerender(<Freshness query={answered(Date.now(), { isPaused: false })} every={60_000} />)
    expect(state()).toBe('live')
  })

  it('says to a screen reader that it is cut off, and that it is back, once each', () => {
    const { rerender } = render(<Freshness label="Orders" query={answered(Date.now())} every={EVERY} />)
    wait(30_000)
    expect(heard()).toBe('Orders: cut off')
    expect(dot()).toHaveTextContent('Orders,')
    document.querySelector('[data-ioiti-announcer="polite"]')!.textContent = ''
    wait(20_000)
    expect(heard()).toBe('')

    rerender(<Freshness label="Orders" query={answered(Date.now())} every={EVERY} />)
    expect(state()).toBe('live')
    expect(heard()).toBe('Orders: live again')
  })

  it('beats once for each answer: not for the one it was drawn with, nor for a second one meanwhile', () => {
    const { rerender } = render(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(ring()).toBeNull()
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(ring()).toBeNull()

    wait(EVERY)
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    const beating = ring()!
    expect(beating).toHaveClass('opacity-0', 'motion-safe:animate-beat')
    wait(200)
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(ring()).toBe(beating)
    beatEnds()
    expect(ring()).toBeNull()
  })

  it('claims nothing before the first answer, which beats', () => {
    const { rerender } = render(<Freshness query={asked} every={EVERY} />)
    expect(state()).toBe('waiting')
    expect(dot()).toHaveTextContent('')
    wait(1_000)
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(state()).toBe('live')
    expect(ring()).not.toBeNull()
  })

  it('is cut off by a failure, and until an answer: one that asks again forgets its error meanwhile', () => {
    const { rerender } = render(<Freshness query={asked} every={EVERY} />)
    rerender(<Freshness query={{ ...asked, isPending: false, error: new Error('503') }} every={EVERY} />)
    expect(state()).toBe('cut')
    rerender(<Freshness query={asked} every={EVERY} />)
    expect(state()).toBe('cut')
    wait(1_000)
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(state()).toBe('live')
  })

  it('counts no time spent with its tab hidden, and claims nothing on its return until an answer', () => {
    const at = Date.now()
    const { rerender } = render(<Freshness query={answered(at)} every={EVERY} />)
    wait(4_000)
    see('hidden')
    wait(600_000)
    expect(state()).toBe('live')
    expect(heard()).toBeFalsy()

    see('visible')
    expect(state()).toBe('waiting')
    expect(dot()).toHaveTextContent(/^10 min ago/)
    wait(1_000)
    rerender(<Freshness query={answered(Date.now())} every={EVERY} />)
    expect(state()).toBe('live')

    // Shown again, and no answer comes.
    see('hidden')
    wait(600_000)
    see('visible')
    wait(9_000)
    expect(state()).toBe('waiting')
    // The clock is read each second.
    wait(2_000)
    expect(state()).toBe('late')
  })

  it('claims nothing of an answer kept from before the page was opened', () => {
    render(<Freshness query={answered(Date.now() - 120_000)} every={EVERY} />)
    expect(state()).toBe('waiting')
    expect(dot()).toHaveTextContent(/^2 min ago/)
    wait(10_000)
    expect(state()).toBe('late')
  })

  it('waits as long again once it is asked more often', () => {
    const query = answered(Date.now())
    const { rerender } = render(<Freshness query={query} every={15_000} />)
    wait(12_000)
    rerender(<Freshness query={query} every={EVERY} />)
    expect(state()).toBe('waiting')
    wait(10_000)
    expect(state()).toBe('late')
  })

  it('keeps the last answer’s moment while another page of a list is asked for', () => {
    const { rerender } = render(<Freshness query={answered(Date.now())} every={EVERY} />)
    wait(2_000)
    rerender(<Freshness query={{ ...answered(0), isPlaceholderData: true }} every={EVERY} />)
    expect(state()).toBe('live')
  })

  it('is as fresh as the oldest of several, and failed when any failed', () => {
    const now = Date.now()
    const { rerender } = render(<Freshness queries={[answered(now), answered(now)]} every={EVERY} />)
    wait(6_000)
    rerender(<Freshness queries={[answered(Date.now()), answered(now)]} every={EVERY} />)
    expect(ring()).toBeNull()
    wait(4_000)
    expect(state()).toBe('late')
    rerender(<Freshness queries={[answered(Date.now()), { ...answered(now), error: new Error('503') }]} every={EVERY} />)
    expect(state()).toBe('cut')
  })

  it('says nothing while nothing is asked again', () => {
    const { container } = render(<Freshness query={answered(Date.now())} every={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('says nothing, and tells its developer, where nothing says when the answers come', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(<Freshness query={{ isPending: false, error: null, data: 1 }} every={EVERY} />)
    expect(container).toBeEmptyDOMElement()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('dataUpdatedAt'))
    warn.mockRestore()
  })

  it('speaks French', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <Freshness label="Commandes" query={answered(Date.now())} every={EVERY} />
      </IoitiProvider>,
    )
    expect(dot()).toHaveTextContent('En direct')
    wait(30_000)
    expect(dot()).toHaveTextContent('Liaison coupée')
    expect(dot()).toHaveTextContent('il y a 30 s')
    expect(heard()).toBe('Commandes\u00a0: liaison coupée')
  })
})

describe('a stream', () => {
  it('is live once open, cut off once it closes, live again as it opens, each opening a beat', () => {
    const { rerender } = render(<Freshness connected={false} />)
    expect(state()).toBe('waiting')
    wait(1_000)
    rerender(<Freshness connected />)
    expect(state()).toBe('live')
    beatEnds()
    // It speaks when it has something to say: silent, it is live still.
    wait(600_000)
    expect(state()).toBe('live')
    expect(ring()).toBeNull()
    rerender(<Freshness connected={false} />)
    expect(state()).toBe('cut')
    expect(dot()).toHaveTextContent(/10 min ago/)
    wait(1_000)
    rerender(<Freshness connected />)
    expect(state()).toBe('live')
    expect(ring()).not.toBeNull()
  })

  it('is cut off where it does not open in a few seconds', () => {
    render(<Freshness connected={false} at={Date.now() - 60_000} />)
    expect(state()).toBe('waiting')
    wait(6_000)
    expect(state()).toBe('cut')
  })

  it('with a pace, is late once it says nothing for two of them', () => {
    const { rerender } = render(<Freshness connected every={1_000} at={null} />)
    expect(state()).toBe('live')
    wait(1_000)
    rerender(<Freshness connected every={1_000} at={new Date()} />)
    wait(1_000)
    expect(state()).toBe('live')
    wait(1_000)
    expect(state()).toBe('late')
  })
})

describe('the state by hand', () => {
  it('is the application’s: nothing is counted', () => {
    const at = Date.now()
    const { rerender } = render(<Freshness state="late" at={at} />)
    expect(dot()).toHaveTextContent(/^0 s ago/)
    rerender(<Freshness state="live" at={at} />)
    wait(600_000)
    expect(state()).toBe('live')
  })
})

/** The figures of a page, each as it is given. */
function Figures() {
  return (
    <>
      <SignedValue value={12.4} kind="money" />
      <SignedValue value={-3} kind="percent" stale={false} />
      <LiveValue value={41} />
      <KpiTile label="Orders" value="214" change={6.5} />
      <KpiTile label="Result" value={<SignedValue value={88} kind="money" />} />
      <KpiStrip items={[{ label: 'Refunds', value: '9', change: 2 }]} />
      <StatCard label="Revenue" value={23950} previous={21480} trend={[1, 2, 3]} animated={false} />
      <AnimatedNumber value={7} />
    </>
  )
}

describe('a QueryState that says how often it asks', () => {
  it('mutes the figures it holds once answers are missing, says each stale once, and gives them back', () => {
    const { rerender } = render(<QueryState query={answered(Date.now())} every={EVERY}>{() => <Figures />}</QueryState>)
    const spoken = () => document.body.textContent!.match(/\(stale\)/g)?.length ?? 0
    expect(spoken()).toBe(0)
    expect(screen.getByText('+€12.40')).toHaveClass('text-positive')

    wait(10_000)
    for (const [figure, selector] of [['+€12.40', 'span'], ['41', 'span'], ['214', 'p'], ['+€88.00', 'span'], ['9', 'dd']]) {
      expect(screen.getByText(figure, { selector })).toHaveClass('text-muted-foreground')
    }
    expect(screen.getByText('+6.5%').parentElement).toHaveClass('text-muted-foreground')
    // Its own `stale` first.
    expect(screen.getByText('−3.00%')).toHaveClass('text-negative')
    expect(screen.getByRole('group', { name: 'Revenue: 23,950, up 12% (stale)' })).toBeInTheDocument()
    // The signed value, the live one, the two tiles and the strip: a tile says it of the figure in it.
    expect(spoken()).toBe(5)

    rerender(<QueryState query={answered(Date.now())} every={EVERY}>{() => <Figures />}</QueryState>)
    expect(spoken()).toBe(0)
    expect(screen.getByText('+€12.40')).toHaveClass('text-positive')
  })

  it('draws its figures again as they go old, not at each answer', () => {
    const drawn = vi.fn()
    function Figure() {
      drawn()
      return <SignedValue value={1} kind="percent" />
    }
    const figure = <Figure />
    const { rerender } = render(<QueryState query={answered(Date.now())} every={EVERY}>{figure}</QueryState>)
    for (let answer = 0; answer < 3; answer++) {
      wait(EVERY)
      rerender(<QueryState query={answered(Date.now())} every={EVERY}>{figure}</QueryState>)
    }
    expect(drawn).toHaveBeenCalledTimes(1)
  })

  it('tells a Freshness and an application’s own figure in it', () => {
    function Own() {
      const fresh = useFreshness()
      return <p>{fresh ? `own ${fresh.state} ${fresh.stale}` : 'own untold'}</p>
    }
    const page = (every: number | false) => (
      <QueryState query={answered(at)} every={every}>
        <Freshness />
        <Own />
      </QueryState>
    )
    const at = Date.now()
    const { rerender } = render(page(EVERY))
    expect(state()).toBe('live')
    expect(screen.getByText('own live false')).toBeInTheDocument()
    wait(10_000)
    expect(state()).toBe('late')
    expect(screen.getByText('own late true')).toBeInTheDocument()

    // Asked no more: nothing is said, and nothing in it is drawn anew.
    const own = screen.getByText(/^own/)
    rerender(page(false))
    expect(dot()).toBeNull()
    expect(screen.getByText('own untold')).toBe(own)
  })

  it('leaves the figures of a query asked once as they are', () => {
    render(<QueryState query={{ isPending: false, error: null, data: 1 }}>{() => <Figures />}</QueryState>)
    wait(600_000)
    expect(screen.getByText('+€12.40')).toHaveClass('text-positive')
  })
})
