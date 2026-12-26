import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { KpiStrip } from './KpiStrip.js'
import { KpiTile } from './KpiTile.js'
import { SAID_MS } from './since-seen.js'
import { QueryState, SignedValue } from './status.js'
import type { QueryLike } from './status.js'

const MINUTE = 60_000

const see = (visibility: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: visibility })
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
/** Away from the page for *ms*; *meanwhile*, what goes on in it. */
const away = (ms: number, meanwhile?: () => void) => {
  see('hidden')
  wait(ms / 2)
  meanwhile?.()
  wait(ms / 2)
  see('visible')
}

beforeEach(() => {
  // Local time: when the reader left, on their own clock.
  vi.useFakeTimers({ now: new Date(2026, 11, 24, 14, 2), toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance', 'Date'] })
})
afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState')
  vi.useRealTimers()
})

const answer = <T,>(data: T, given: Partial<QueryLike<T>> = {}): QueryLike<T> => ({ isPending: false, error: null, data, dataUpdatedAt: Date.now(), ...given })
const polled = (query: QueryLike<ReactNode>, given: Partial<{ change: number; goodWhen: 'up' | 'down'; hint: ReactNode }> = { hint: 'today' }) => (
  <QueryState query={query} every={5_000}>
    {(value) => <KpiTile label="Earned" value={value} {...given} />}
  </QueryState>
)
/** What the tile says of the time one was away, for the eye. */
const said = () => document.querySelector('.absolute.truncate')?.textContent?.replace(/[\u00a0\u202f]/g, ' ') ?? null

describe('once the tab is come back to', () => {
  it('a figure says by how much it changed, at the first answer, for the time to read it, in place of its line', () => {
    const { rerender } = render(polled(answer('€4,524.00')))
    away(40 * MINUTE)
    expect(said()).toBeNull()
    wait(300)
    rerender(polled(answer('€4,834.20')))
    expect(said()).toBe('+€310.20 since 14:02')
    // The line is there throughout, for a screen reader: out of sight.
    expect(screen.getByText('today')).toHaveClass('opacity-0')
    expect(screen.getByText('+€310.20').closest('[aria-hidden]')).not.toBeNull()
    expect(screen.getByText('+€310.20')).toHaveClass('text-foreground')

    // Still true as the next answers come.
    wait(5_000)
    rerender(polled(answer('€4,830.00')))
    expect(said()).toBe('+€306.00 since 14:02')
    wait(SAID_MS - 5_000)
    expect(screen.getByText('today')).not.toHaveClass('opacity-0')

    // An ordinary refresh from then on.
    vi.useRealTimers()
    rerender(polled(answer('€4,831.00')))
    expect(screen.getByText('today')).not.toHaveClass('opacity-0')
  })

  it('takes the tone of what its change means where it has one, a percentage in points', () => {
    const { rerender } = render(polled(answer('2.0%'), { change: 1, goodWhen: 'down' }))
    away(MINUTE)
    rerender(polled(answer('3.5%'), { change: 2, goodWhen: 'down' }))
    expect(said()).toBe('+1.5 pts since 14:02')
    expect(screen.getByText('+1.5 pts')).toHaveClass('text-negative')
  })

  it('says the day as well where it is another one', () => {
    const { rerender } = render(polled(answer('12')))
    away(20 * 60 * MINUTE)
    rerender(polled(answer('15')))
    expect(said()).toBe('+3 since 24 Dec, 14:02')
  })

  it('says nothing after less than a minute, for an answer that is the same, nor at the ones after it', () => {
    const { rerender } = render(polled(answer('12')))
    away(MINUTE - 1000)
    rerender(polled(answer('15')))
    expect(said()).toBeNull()

    away(MINUTE)
    rerender(polled(answer('15')))
    wait(5_000)
    rerender(polled(answer('18')))
    expect(said()).toBeNull()
  })

  it('says nothing of what the reader asked for: another account, whose answer had come before', () => {
    const { rerender } = render(polled(answer('12')))
    const before = answer('90', { dataUpdatedAt: Date.now() - 1000 })
    away(MINUTE)
    rerender(polled(before))
    expect(said()).toBeNull()
    wait(5_000)
    rerender(polled(answer('95')))
    expect(said()).toBeNull()
  })

  it('says at once what changed while the tab was hidden, a stream having no answer to wait for', () => {
    const tile = (value: string) => <KpiTile label="Orders" value={value} animate />
    const { rerender } = render(tile('120'))
    away(10 * MINUTE, () => rerender(tile('131')))
    expect(said()).toBe('+11 since 14:02')
    wait(SAID_MS)
    // Then nothing tells an answer from what the reader does.
    away(10 * MINUTE)
    rerender(tile('140'))
    expect(screen.queryByText('+9')).toBeNull()
  })

  it('stays while it is pointed at', () => {
    const { rerender } = render(polled(answer('12')))
    away(MINUTE)
    rerender(polled(answer('15')))
    const tile = screen.getByText('Earned').closest('.glass-tile')!
    fireEvent.pointerEnter(tile)
    wait(3 * SAID_MS)
    expect(screen.getByText('today')).toHaveClass('opacity-0')
    fireEvent.pointerLeave(tile)
    expect(screen.getByText('today')).not.toHaveClass('opacity-0')
  })

  it('has none to say where it could be false, nor where figures do not move', () => {
    const { rerender } = render(polled(answer('999 ms')))
    away(MINUTE)
    rerender(polled(answer('1.2 s')))
    expect(said()).toBeNull()
    rerender(<KpiTile label="Orders" value="12" />)
    away(MINUTE, () => rerender(<KpiTile label="Orders" value="15" />))
    expect(said()).toBeNull()
  })

  it('is said by a strip, figure by figure, and by a tile that holds a signed value', () => {
    const strip = (query: QueryLike<number>) => (
      <QueryState query={query} every={5_000}>
        {(data) => (
          <>
            <KpiStrip items={[{ label: 'Orders', value: String(data), hint: 'today' }, { label: 'Refunds', value: '4', hint: 'this week' }]} />
            <KpiTile label="Result" value={<SignedValue value={data - 20} kind="money" />} />
          </>
        )}
      </QueryState>
    )
    const { rerender } = render(strip(answer(12)))
    away(MINUTE)
    rerender(strip(answer(31)))
    expect([...document.querySelectorAll('.absolute.truncate')].map((each) => each.textContent)).toEqual(['+19 since 14:02', '+€19.00 since 14:02'])
    expect(screen.getByText('this week').parentElement).not.toHaveClass('opacity-0')
  })

  it('speaks French', () => {
    const french = (value: string) => (
      <IoitiProvider locale="fr-FR" messages={fr}>
        {polled(answer(value))}
      </IoitiProvider>
    )
    const { rerender } = render(french('71,7\u00a0%'))
    away(MINUTE)
    rerender(french('73,2\u00a0%'))
    expect(said()).toBe('+1,5 pt depuis 14:02')
  })
})
