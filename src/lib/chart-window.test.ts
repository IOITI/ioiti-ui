import { describe, expect, it } from 'vitest'

import { drawnTo, momentsOf, momentsShown, movedBy, partAt } from './chart-window.js'

const BOUNDS = { from: 0, to: 100, least: 10 }

describe('what of a window is under the pointer', () => {
  it('is an edge from a little out of it to a little within, its middle, or what is beside it', () => {
    const at = (x: number) => partAt(x, 100, 200, 400)
    expect([87, 88, 100, 112, 113, 187, 188, 212, 213].map(at)).toEqual(['beside', 'from', 'from', 'from', 'middle', 'middle', 'to', 'to', 'beside'])
    // A finger is wider.
    expect(partAt(82, 100, 200, 400, 20)).toBe('from')
  })

  it('keeps a middle to be held by, however narrow; and has none to move where it is all there is', () => {
    expect([99, 101, 103, 105, 106].map((x) => partAt(x, 100, 106, 400))).toEqual(['from', 'from', 'middle', 'to', 'to'])
    expect([0, 200, 400].map((x) => partAt(x, 0, 400, 400))).toEqual(['from', 'whole', 'to'])
  })
})

describe('a window moved by hand', () => {
  const window = { from: 40, to: 60 }

  it('keeps how long it is by its middle, and stops at the ends', () => {
    expect(movedBy(window, 'middle', 12.5, BOUNDS)).toEqual({ from: 52.5, to: 72.5 })
    expect(movedBy(window, 'middle', 80, BOUNDS)).toEqual({ from: 80, to: 100 })
    expect(movedBy(window, 'beside', -80, BOUNDS)).toEqual({ from: 0, to: 20 })
  })

  it('widens and narrows by an edge, never past the other', () => {
    expect(movedBy(window, 'from', -80, BOUNDS)).toEqual({ from: 0, to: 60 })
    expect(movedBy(window, 'from', 40, BOUNDS)).toEqual({ from: 50, to: 60 })
    expect(movedBy(window, 'to', 80, BOUNDS)).toEqual({ from: 40, to: 100 })
    expect(movedBy(window, 'to', -40, BOUNDS)).toEqual({ from: 40, to: 50 })
  })

  it('is drawn from a moment to another, either way, within the ends', () => {
    expect(drawnTo(30, 70, BOUNDS)).toEqual({ from: 30, to: 70 })
    expect(drawnTo(70, 30, BOUNDS)).toEqual({ from: 30, to: 70 })
    // As short as it may be at first, on the side it is drawn to.
    expect(drawnTo(30, 32, BOUNDS)).toEqual({ from: 30, to: 40 })
    expect(drawnTo(30, 28, BOUNDS)).toEqual({ from: 20, to: 30 })
    expect(drawnTo(98, 130, BOUNDS)).toEqual({ from: 90, to: 100 })
    expect(drawnTo(4, -20, BOUNDS)).toEqual({ from: 0, to: 10 })
  })
})

describe('the moments of a window', () => {
  const TIMES = [0, 10, 20, 30, 40, 50]

  it('are the nearest to its edges, never fewer than two', () => {
    expect(momentsOf(TIMES, { from: 12, to: 38 }, 'to')).toEqual([1, 4])
    // Narrowed to nothing, the edge that was moved gives way.
    expect(momentsOf(TIMES, { from: 21, to: 23 }, 'to')).toEqual([2, 3])
    expect(momentsOf(TIMES, { from: 17, to: 20 }, 'from')).toEqual([1, 2])
    expect(momentsOf(TIMES, { from: 48, to: 50 }, 'to')).toEqual([4, 5])
    expect(momentsOf(TIMES, { from: 0, to: 2 }, 'from')).toEqual([0, 1])
  })

  it('last as long as before once it is moved whole, over a night with nothing too', () => {
    const DAYS = [0, 1, 2, 3, 24, 25, 26, 27]
    expect(momentsOf(DAYS, { from: 23.7, to: 25.7 }, 'middle')).toEqual([4, 6])
    // Against the end, it is the end that counts.
    expect(momentsOf(DAYS, { from: 24.6, to: 27 }, 'middle')).toEqual([5, 7])
    // Held where there is nothing, it takes what is on either side.
    expect(momentsOf(DAYS, { from: 10, to: 12 }, 'middle')).toEqual([3, 4])
  })
})

describe('what a stretch shows', () => {
  const TIMES = [0, 10, 20, 30]

  it('is the moments in it; the whole, where it has fewer than two', () => {
    expect(momentsShown(TIMES, { from: 5, to: 20 }, false)).toEqual([1, 2])
    expect(momentsShown(TIMES, { from: 12, to: 28 }, false)).toBeNull()
    expect(momentsShown(TIMES, { from: 40, to: 60 }, false)).toBeNull()
    expect(momentsShown(TIMES, null, false)).toBeNull()
    expect(momentsShown([5], { from: 0, to: 10 }, false)).toBeNull()
  })

  it('is what is beyond its edges too while it is held, whatever is between them', () => {
    expect(momentsShown(TIMES, { from: 12, to: 18 }, true)).toEqual([1, 2])
    expect(momentsShown(TIMES, { from: 10, to: 20 }, true)).toEqual([1, 2])
    expect(momentsShown(TIMES, { from: -5, to: 12 }, true)).toEqual([0, 2])
    expect(momentsShown(TIMES, { from: 22, to: 45 }, true)).toEqual([2, 3])
    expect(momentsShown(TIMES, { from: 30, to: 45 }, true)).toBeNull()
  })
})
