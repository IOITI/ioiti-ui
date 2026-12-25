import { act, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DIGITS_MS } from '../lib/moving-digits.js'
import { IoitiProvider } from './IoitiProvider.js'
import { KpiStrip } from './KpiStrip.js'
import { KpiTile } from './KpiTile.js'
import { QueryState, SignedValue } from './status.js'
import type { QueryLike } from './status.js'
import { LiveLineChart } from './ui/live-line-chart.js'

/** What stands for the layout jsdom has not: a line of characters 10 px wide each. */
const CHAR = 10

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
  HTMLElement.prototype.animate = vi.fn(() => ({}) as Animation)
  Range.prototype.getBoundingClientRect = function () {
    return { left: this.startOffset * CHAR, width: (this.endOffset - this.startOffset) * CHAR } as DOMRect
  }
  vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(() => [{}] as unknown as DOMRectList)
})

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'animate')
  Reflect.deleteProperty(Range.prototype, 'getBoundingClientRect')
  vi.restoreAllMocks()
  vi.useRealTimers()
})

/**
 * What is drawn over the figures as they move: what stays ("1,2@0", at its place), then what goes and what comes, from below
 * or from above ("8@30 9@30 ↑").
 */
const moving = () =>
  [...document.querySelectorAll<HTMLElement>('[aria-hidden="true"].whitespace-pre')].map((over) => {
    const written = (one: Element) => `${one.textContent}@${(one as HTMLElement).style.left.replace('px', '') || 0}`
    const runs = [...over.children]
    const reel = runs.pop()!.lastElementChild!
    return [...runs.map(written), ...[...reel.children].map((one) => `${written(one)}${one.matches('.top-full') ? ' ↑' : one.matches('.-top-full') ? ' ↓' : ' goes'}`)]
  })
const settle = () => act(() => vi.advanceTimersByTime(DIGITS_MS))

const answer = <T,>(data: T, given: Partial<QueryLike<T>> = {}): QueryLike<T> => ({ isPending: false, error: null, data, dataUpdatedAt: Date.now(), ...given })
const polled = <T,>(query: QueryLike<T>, children: (data: T) => ReactNode, every: number | false = 5_000) => (
  <QueryState query={query} every={every}>
    {children}
  </QueryState>
)
const tile = (value: string) => <KpiTile label="Orders" value={value} />

describe('a figure asked again and again', () => {
  it('moves the digits that changed as an answer comes, its text there all along, plain again once they have', () => {
    const { rerender } = render(polled(answer('1,284'), tile))
    expect(moving()).toEqual([])

    settle()
    rerender(polled(answer('1,295'), tile))
    expect(moving()).toEqual([['1,2@0', '8@30 goes', '4@40 goes', '9@30 ↑', '5@40 ↑']])
    expect(screen.getByText('1,295')).toHaveStyle({ opacity: '0' })
    expect(screen.getByText('1,295')).not.toHaveAttribute('aria-hidden')

    settle()
    expect(moving()).toEqual([])
    expect(screen.getByText('1,295').getAttribute('style') || '').toBe('')
  })

  it('counts its places from the last: what it gains comes before them, what it loses goes', () => {
    const { rerender } = render(polled(answer('€999'), tile))
    settle()
    rerender(polled(answer('€1,000'), tile))
    expect(moving()).toEqual([['€@0', '9@10 goes', '9@20 goes', '9@30 goes', '1@10 ↑', ',@20 ↑', '0@30 ↑', '0@40 ↑', '0@50 ↑']])
    settle()
    rerender(polled(answer('€1,001'), tile))
    settle()
    rerender(polled(answer('€901'), tile))
    // Those that stay glide to where they are: a run of its own, apart from what stands before what went.
    expect(moving()).toEqual([['€@0', '01@20', '1@10 goes', ',@20 goes', '0@30 goes', '9@10 ↓']])
    expect(vi.mocked(HTMLElement.prototype.animate).mock.lastCall?.[0]).toEqual([{ transform: 'translateX(20px)' }, { transform: 'translateX(0px)' }])
  })

  it('moves its change with it, a strip’s figures, a signed value it holds, and the last answer once nothing more is asked', () => {
    const page = (n: number) => (
      <>
        <KpiTile label="Orders" value={n} change={n / 10} />
        <KpiTile label="Result" value={<SignedValue value={n} kind="money" />} />
        <KpiStrip items={[{ label: 'Refunds', value: `${n}%`, change: n }]} />
      </>
    )
    const { rerender } = render(polled(answer(12), page))
    settle()
    rerender(polled(answer(13), page))
    expect(moving()).toHaveLength(5)
    settle()
    rerender(polled(answer(14), page, false))
    expect(moving()).toHaveLength(5)
  })

  it('leaves a signed value of its own, in a table or a text, as it is asked', () => {
    const { rerender } = render(polled(answer(12), (n) => <SignedValue value={n} kind="money" />))
    settle()
    rerender(polled(answer(13), (n) => <SignedValue value={n} kind="money" />))
    expect(moving()).toEqual([])
  })

  it('is the headline of a live chart too, and stands still in both where it is told to', () => {
    let push: (value: number) => void = () => {}
    const page = (animate?: boolean) =>
      polled(answer('12'), (value) => (
        <>
          <KpiTile label="Orders" value={value} animate={animate} />
          <LiveLineChart initial={[3, 5]} animate={animate} source={(send) => void (push = send)} />
        </>
      ))
    const { rerender } = render(page())
    settle()
    act(() => push(6))
    expect(moving()).toEqual([['5@0 goes', '6@0 ↑']])
    rerender(page(false))
    settle()
    act(() => push(7))
    expect(moving()).toEqual([])
  })
})

describe('a figure that changes at once', () => {
  it('is of the answer the reader asked for: other days, another account', () => {
    const { rerender } = render(polled(answer('1,284'), tile))
    settle()
    // The earlier answer stands in while the one asked for comes.
    rerender(polled(answer('1,284', { isPlaceholderData: true }), tile))
    rerender(polled(answer('9,731'), tile))
    expect(moving()).toEqual([])
    expect(screen.getByText('9,731')).toBeInTheDocument()
    // One kept from before, shown again: older than the one it takes the place of.
    settle()
    rerender(polled(answer('1,284', { dataUpdatedAt: Date.now() - 60_000 }), tile))
    expect(moving()).toEqual([])
  })

  it('is another figure: its unit, its decimals, or none', () => {
    const { rerender } = render(polled(answer('999 ms'), tile))
    for (const next of ['1.2 s', '1.25 s', '—', '12:30']) {
      settle()
      rerender(polled(answer(next), tile))
      expect(moving()).toEqual([])
    }
  })

  it('changes faster than it moves: it never runs behind its value', () => {
    const { rerender } = render(polled(answer('10'), tile))
    settle()
    rerender(polled(answer('11'), tile))
    expect(moving()).toHaveLength(1)
    act(() => vi.advanceTimersByTime(DIGITS_MS - 1))
    rerender(polled(answer('12'), tile))
    expect(moving()).toEqual([])
    expect(screen.getByText('12').getAttribute('style') || '').toBe('')
  })

  it('is asked once, reads on two lines, or is drawn where motion is reduced', () => {
    const { rerender } = render(polled(answer('10'), tile, false))
    settle()
    rerender(polled(answer('11'), tile, false))
    expect(moving()).toEqual([])

    rerender(polled(answer('11'), tile))
    vi.mocked(Element.prototype.getClientRects).mockImplementation(() => [{}, {}] as unknown as DOMRectList)
    settle()
    rerender(polled(answer('12'), tile))
    expect(moving()).toEqual([])
    vi.mocked(Element.prototype.getClientRects).mockImplementation(() => [{}] as unknown as DOMRectList)

    const still = (value: string) => <IoitiProvider reducedMotion="always">{polled(answer(value), tile)}</IoitiProvider>
    rerender(still('12'))
    settle()
    rerender(still('13'))
    expect(moving()).toEqual([])
  })
})

describe('a figure that is told to move', () => {
  it('moves outside a query, and keeps nothing of it where it is taken away meanwhile', () => {
    const { rerender, unmount } = render(<KpiTile animate label="Orders" value={12} />)
    settle()
    rerender(<KpiTile animate label="Orders" value={11} />)
    expect(moving()).toEqual([['1@0', '2@10 goes', '1@10 ↓']])
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
