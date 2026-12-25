import { readFileSync } from 'node:fs'

import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { closedUp, firstRows, LEAVING_MS, nextRows } from './live-rows.js'
import type { LiveGiven, LiveState } from './live-rows.js'

type Said = Omit<LiveGiven, 'children'>

/** A list as a page writes it: a row a letter, each its own key. */
const list = (ids: string, said: Said = {}): LiveGiven => ({ children: [...ids].map((id) => <li key={id}>{id}</li>), ...said })
/** What it draws once given each list in turn. */
const given = (first: LiveGiven, ...then: LiveGiven[]): LiveState => then.reduce<LiveState>((state, next) => nextRows(next, state), firstRows(first))
/** Its rows in words: `+n` one that is news, `-n` one on its way out. */
const drawn = (state: Pick<LiveState, 'rows'>) =>
  state.rows.map(({ key, place }) => `${place.news ? '+' : ''}${place.leaving ? '-' : ''}${key}`).join(' ')

describe('a row that comes by itself', () => {
  it('is news, wherever it comes; what was there as the list was drawn is not', () => {
    expect(drawn(given(list('abc')))).toBe('a b c')
    const state = given(list('abc'), list('nabc'))
    expect(drawn(state)).toBe('+n a b c')
    expect(state.moved).toBe(true)
    expect(drawn(given(list('abcd'), list('abncd')))).toBe('a b +n c d')
    expect(drawn(given(list('abc'), list('abcn')))).toBe('a b c +n')
  })

  it('is news once: as the list is given again, it is a row as any other', () => {
    expect(drawn(given(list('abc'), list('nabc'), list('nabc')))).toBe('n a b c')
    expect(drawn(given(list('abc'), list('nabc'), list('mnabc')))).toBe('+m n a b c')
  })

  it('takes the room of the one it pushes out of a list cut short, which goes at once', () => {
    expect(drawn(given(list('abc'), list('nab')))).toBe('+n a b')
    // The last lines of a journal: the first goes, the new one comes at the end.
    expect(drawn(given(list('abcd'), list('bcde')))).toBe('b c d +e')
  })

  it('is no news in another list: fewer than half of its rows were there', () => {
    const state = given(list('abcd'), list('wxyd'))
    expect(drawn(state)).toBe('w x y d')
    expect(state.moved).toBe(false)
    expect(drawn(given(list('ab'), list('na')))).toBe('+n a')
    expect(drawn(given(list(''), list('a')))).toBe('a')
  })

  it('is news alone, in the place of another alone', () => {
    expect(drawn(given(list('a'), list('n')))).toBe('+n')
    expect(drawn(given(list('ab'), list('n')))).toBe('n')
  })
})

describe('a row that goes', () => {
  it('fades where it was, then the others close up', () => {
    const state = given(list('abcd'), list('abd'))
    expect(drawn(state)).toBe('a b -c d')
    const closed = closedUp(state, new Set('c'))
    expect(drawn(closed)).toBe('a b d')
    expect(closed.moved).toBe(true)
  })

  it('keeps its place while another goes after it, each gone in its time', () => {
    const state = given(list('abcd'), list('abd'), list('bd'))
    expect(drawn(state)).toBe('-a b -c d')
    expect(drawn(closedUp(state, new Set('c')))).toBe('-a b d')
  })

  it('is there again if it comes back before it is gone, and is no news', () => {
    const state = given(list('abc'), list('ac'), list('abc'))
    expect(drawn(state)).toBe('a b c')
    expect(drawn(closedUp(state, new Set('b')))).toBe('a b c')
  })

  it('says what it said last, while the others say something new', () => {
    const [before, after] = [<li key="a">1</li>, <li key="b">1</li>].map((row, at) => [row, <li key={'ab'[at]}>2</li>] as const)
    const state = given({ children: [before[0], after[0]] }, { children: [before[1]] })
    expect(state.rows.map((row) => row.child)).toEqual([before[1], after[0]])
  })
})

describe('a row that was there, out of sight', () => {
  it('fills the end of a list cut short as one above it goes, once that one has faded, and is no news', () => {
    const state = given(list('abcd'), list('abde'))
    expect(drawn(state)).toBe('a b -c d')
    expect(drawn(closedUp(state, new Set('c')))).toBe('a b d e')
  })

  it('is known by the list its page is a part of: the first one gone, the next page’s comes', () => {
    const state = given(list('abc', { among: new Set('abcdef') }), list('bcd', { among: new Set('bcdef') }))
    expect(drawn(state)).toBe('-a b c')
    expect(drawn(closedUp(state, new Set('a')))).toBe('b c d')
    // One that was in no page is news, even at the end as another goes.
    expect(drawn(given(list('abc', { among: new Set('abc') }), list('acz', { among: new Set('acz') })))).toBe('a c +z')
  })

  it('is the next one of a server’s page, whichever went', () => {
    expect(drawn(given(list('abcd', { server: true }), list('bcde', { server: true })))).toBe('-a b c d')
  })
})

describe('what the reader asked for', () => {
  it('is made at once: a search, a sort, a page', () => {
    const state = given(list('abcd', { view: '1' }), list('dcba', { view: '2' }))
    expect(drawn(state)).toBe('d c b a')
    expect(state.moved).toBe(false)
    expect(drawn(given(list('abc', { view: '1' }), list('nabc', { view: '2' })))).toBe('n a b c')
    // The next change is the server's again.
    expect(drawn(given(list('abc', { view: '1' }), list('nabc', { view: '2' }), list('mnabc', { view: '2' })))).toBe('+m n a b c')
  })

  it('is made at once when its rows come later, from a server', () => {
    const asked = { view: '2', server: true }
    const state = given(list('abc', { view: '1', server: true }), list('abc', { ...asked, busy: true }), list('nabc', asked))
    expect(drawn(state)).toBe('n a b c')
    expect(state.moved).toBe(false)
    expect(drawn(nextRows(list('mnabc', asked), state))).toBe('+m n a b c')
  })

  it('is answered by the same rows too: what comes after is news', () => {
    const asked = { view: '2', server: true }
    const state = given(list('abc', { view: '1', server: true }), list('abc', { ...asked, busy: true }), list('abc', asked))
    expect(drawn(nextRows(list('nabc', asked), state))).toBe('+n a b c')
  })

  it('is more of the rows, which are no news once they come', () => {
    const state = given(list('abcd'), list('abcd', { asking: true }), list('abcdef'))
    expect(drawn(state)).toBe('a b c d e f')
    expect(drawn(nextRows(list('nabcdef'), state))).toBe('+n a b c d e f')
  })
})

describe('the answer to another question', () => {
  it('is made at once, once it comes in the place of an earlier one', () => {
    const state = given(list('ab'), list('ab', { earlier: true }), list('abc'))
    expect(drawn(state)).toBe('a b c')
    expect(state.moved).toBe(false)
    // The next one is the same question's, asked again.
    expect(drawn(nextRows(list('nabc'), state))).toBe('+n a b c')
  })

  it('is made at once where it was kept from before: it is older than the one shown', () => {
    const state = given(list('ab', { at: 2000 }), list('abc', { at: 1000 }))
    expect(drawn(state)).toBe('a b c')
    expect(drawn(nextRows(list('nabc', { at: 3000 }), state))).toBe('+n a b c')
  })

  it('is what a choice of the reader waited for, though its rows are the same', () => {
    const asked = { view: '2', server: true }
    const state = given(list('abc', { view: '1', server: true }), list('abc', { ...asked, earlier: true }), list('abc', asked))
    expect(drawn(nextRows(list('nabc', asked), state))).toBe('+n a b c')
  })
})

describe('the keys of the rows', () => {
  const rows = (ids: string) => [...ids].map((id) => <li key={id}>{id}</li>)

  it('are theirs, or their place where one has none, beside a list of others', () => {
    const beside = (others: ReactNode) => (
      <ul>
        <li>total</li>
        {others}
        {null}
      </ul>
    )
    const [before, after] = [rows('ab'), rows('nab')].map((others) => ({ children: beside(others).props.children as ReactNode }))
    expect(drawn(given(before, after))).toBe('.0 +1:n 1:a 1:b')
  })

  it('stay the same as one that is drawn on a condition comes', () => {
    const [before, after] = [false, true].map((open) => ({ children: [...rows('ab'), open && <li key="n">n</li>] }))
    expect(drawn(given(before, after))).toBe('a b +n')
  })
})

it('takes away a row that goes once the stylesheet has faded it', () => {
  const [, length] = readFileSync('src/styles/motion.css', 'utf8').match(/\[data-leaving\] \{\s*animation: ioiti-fade-out (\d+)ms/) ?? []
  expect(Number(length)).toBe(LEAVING_MS)
})
