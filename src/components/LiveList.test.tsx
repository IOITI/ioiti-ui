import { act, render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LEAVING_MS } from '../lib/live-rows.js'
import { MARK_MS } from '../lib/mark.js'
import { expectAccessible } from '../../test/a11y.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LiveList, LiveListItem } from './LiveList.js'
import { QueryState } from './status.js'
import type { QueryLike } from './status.js'
import { Table, TableBody, TableCell, TableRow } from './Table.js'

const ROW = 40
const glides = vi.fn<(row: string, frames: Keyframe[]) => void>()
let hidden = false

// jsdom lays nothing out and animates nothing: here a row is 40 px tall, under those before it.
beforeEach(() => {
  vi.useFakeTimers()
  glides.mockClear()
  hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(ROW)
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches('li, tr') ? [...this.parentElement!.children].indexOf(this) * ROW : 0
  })
  HTMLElement.prototype.animate = function (frames) {
    glides(this.textContent, frames as Keyframe[])
    return { cancel() {} } as Animation
  }
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  Reflect.deleteProperty(HTMLElement.prototype, 'animate')
})

const Signals = ({ names }: { names: string }) => (
  <LiveList aria-label="Signals">
    {[...names].map((name) => (
      <LiveListItem key={name}>{name}</LiveListItem>
    ))}
  </LiveList>
)
const items = () => [...screen.getByRole('list', { name: 'Signals' }).children]
const item = (name: string) => screen.getByText(name)
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms))
/** What glided, and from how many pixels off its place. */
const glided = () => glides.mock.calls.map(([row, [from]]) => [row, String(from.transform)])

describe('a live list', () => {
  it('marks the one that comes, for a moment, and lets the others glide to make it room', () => {
    const { rerender } = render(<Signals names="abc" />)
    expect(items().some((row) => row.hasAttribute('data-arrived'))).toBe(false)

    rerender(<Signals names="nabc" />)
    expect(items().map((row) => row.textContent)).toEqual(['n', 'a', 'b', 'c'])
    expect(items().filter((row) => row.hasAttribute('data-arrived'))).toEqual([item('n')])
    expect(glided()).toEqual([['a', 'translateY(-40px)'], ['b', 'translateY(-40px)'], ['c', 'translateY(-40px)']])

    pass(MARK_MS)
    expect(item('n')).not.toHaveAttribute('data-arrived')
  })

  it('lets the one that goes fade first, out of reach, then closes up', () => {
    const { rerender } = render(<Signals names="abc" />)
    rerender(<Signals names="ac" />)
    expect(item('b')).toHaveAttribute('data-leaving')
    expect(item('b')).toHaveAttribute('inert')
    expect(glided()).toEqual([])

    pass(LEAVING_MS)
    expect(items().map((row) => row.textContent)).toEqual(['a', 'c'])
    expect(glided()).toEqual([['c', 'translateY(40px)']])
  })

  it('gets lower as its rows close up, not at once: a view at the foot of the page comes up with it', async () => {
    const signals = (names: string) => (
      <Table aria-label="Signals">
        <TableBody live>
          {[...names].map((name) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
    const { container, rerender } = render(signals('abc'))
    const frame = container.querySelector('[data-table-frame]')!
    const asked = window.getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, part) =>
      element === frame ? ({ height: `${frame.querySelectorAll('tr').length * ROW}px` } as CSSStyleDeclaration) : asked(element, part),
    )
    const heights = () => glides.mock.calls.map(([, frames]) => frames).filter(([from]) => 'height' in from)
    container.scrollTop = 500

    rerender(signals('ac'))
    pass(LEAVING_MS)
    // As low as its rows now, to be read: the browser takes the view up with the foot of the page.
    container.scrollTop = 460
    await Promise.resolve()
    expect(heights()).toEqual([[{ height: '120px' }, { height: '80px' }]])
    expect(container.scrollTop).toBe(500)
    expect(frame).toHaveAttribute('data-gliding')

    // Drawn again with the same rows, as a page is at any answer: it goes on.
    rerender(signals('ac'))
    await Promise.resolve()
    expect(frame).toHaveAttribute('data-gliding')
    expect(heights()).toHaveLength(1)
    // Another list meanwhile: as high as its rows, at once.
    rerender(signals('xyz'))
    expect(frame).not.toHaveAttribute('data-gliding')
    // One that comes takes its room at once.
    rerender(signals('wxyz'))
    await Promise.resolve()
    expect(heights()).toHaveLength(1)
  })

  it('fills its end from out of sight, unmarked, coming with the row above it', () => {
    const { rerender } = render(<Signals names="abcd" />)
    rerender(<Signals names="acde" />)
    pass(LEAVING_MS)
    expect(items().map((row) => row.textContent)).toEqual(['a', 'c', 'd', 'e'])
    expect(item('e')).not.toHaveAttribute('data-arrived')
    expect(glided().at(-1)).toEqual(['e', 'translateY(40px)'])
    expect(glides.mock.calls.at(-1)?.[1]).toEqual([expect.objectContaining({ opacity: 0 }), expect.objectContaining({ opacity: 1 })])
  })

  it('leaves alone the rows a page scrolled out of sight', () => {
    const many = Array.from({ length: 60 }, (_, at) => String.fromCharCode(0x4e00 + at)).join('')
    const { rerender } = render(<Signals names={many} />)
    rerender(<Signals names={`n${many}`} />)
    // jsdom's window is 768 px high: nineteen rows and a part of one.
    expect(glided()).toHaveLength(Math.ceil(768 / ROW))
  })

  it('marks what came while its tab was hidden once it is looked at, and glides nothing meanwhile', () => {
    const { rerender } = render(<Signals names="abc" />)
    hidden = true
    rerender(<Signals names="nabc" />)
    // The list is given again meanwhile: the mark still waits.
    rerender(<Signals names="nabc" />)
    pass(MARK_MS)
    expect(item('n')).not.toHaveAttribute('data-arrived')
    expect(glided()).toEqual([])

    hidden = false
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(item('n')).toHaveAttribute('data-arrived')
  })

  it('still marks, and fades, where motion is reduced; nothing glides', () => {
    const still = (names: string) => (
      <IoitiProvider reducedMotion="always">
        <Signals names={names} />
      </IoitiProvider>
    )
    const { rerender } = render(still('abc'))
    rerender(still('nabc'))
    expect(item('n')).toHaveAttribute('data-arrived')
    rerender(still('nab'))
    expect(item('c')).toHaveAttribute('data-leaving')
    pass(LEAVING_MS)
    expect(items()).toHaveLength(3)
    expect(glided()).toEqual([])
  })

  it('gives each item’s element to its ref, and nothing of its own to a list in an item', () => {
    const ref = createRef<HTMLLIElement>()
    const nested = (rows: string) => (
      <LiveList aria-label="Signals">
        <LiveListItem key="a">a</LiveListItem>
        <LiveListItem key="b">b</LiveListItem>
        {rows && (
          <LiveListItem key="n" ref={ref}>
            <Table aria-label="Fills">
              <TableBody>
                <TableRow>
                  <TableCell>12</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </LiveListItem>
        )}
      </LiveList>
    )
    const { rerender } = render(nested(''))
    rerender(nested('n'))
    expect(ref.current).toHaveAttribute('data-arrived')
    expect(within(ref.current!).getByRole('row')).not.toHaveAttribute('data-arrived')
  })

  it('is a list as any other to a screen reader, as its items come and go', async () => {
    vi.useRealTimers()
    const { container, rerender } = render(<Signals names="abc" />)
    rerender(<Signals names="nabc" />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    await expectAccessible(container)
  })
})

describe('a live list in a QueryState', () => {
  const answer = (names: string, more: Partial<QueryLike<string>> = {}): QueryLike<string> => ({
    data: names,
    isPending: false,
    error: null,
    ...more,
  })
  const page = (query: QueryLike<string>, every?: number) => (
    <QueryState query={query} every={every}>
      {(names) => <Signals names={names} />}
    </QueryState>
  )
  const marked = () => items().flatMap((row) => (row.hasAttribute('data-arrived') ? [row.textContent] : []))

  it('marks what comes by itself, not the rows of other days the reader asked for', () => {
    const { rerender } = render(page(answer('ab')))
    // TanStack Query's keepPreviousData: the rows there stay until those asked for come.
    rerender(page(answer('ab', { isPlaceholderData: true })))
    rerender(page(answer('abc')))
    expect(items()).toHaveLength(3)
    expect(marked()).toEqual([])
    expect(glided()).toEqual([])

    rerender(page(answer('nabc')))
    expect(marked()).toEqual(['n'])
  })

  it('nor those it had already, shown again at once: they came before', () => {
    const now = Date.now()
    const { rerender } = render(page(answer('ab', { dataUpdatedAt: now }), 5_000))
    rerender(page(answer('abc', { dataUpdatedAt: now - 60_000 }), 5_000))
    expect(marked()).toEqual([])

    rerender(page(answer('nabc', { dataUpdatedAt: now + 1_000 }), 5_000))
    expect(marked()).toEqual(['n'])
  })
})

it('an item outside a live list is a plain one', () => {
  render(
    <ul>
      <LiveListItem className="py-1">alone</LiveListItem>
    </ul>,
  )
  expect(screen.getByRole('listitem')).toHaveClass('py-1')
  expect(screen.getByRole('listitem').getAttributeNames()).toEqual(['class'])
})
