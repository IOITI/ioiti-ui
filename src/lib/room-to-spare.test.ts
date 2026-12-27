import { describe, expect, it } from 'vitest'

import { shareFor } from './room-to-spare.js'
import type { Tried } from './room-to-spare.js'

/** What is drawn at a share, its heights whole pixels, laid out as *held* says: tried until it is done. */
function settle(room: number, heights: number[], held: (heights: number[]) => number) {
  const tried: Tried[] = []
  let share = 1
  for (let times = 0; times < 20; times++) {
    tried.push({ share, held: held(heights.map((height) => Math.floor(height * share))) })
    const next = shareFor(room, heights, tried)
    if (next === share) break
    share = next
  }
  return { share, held: tried[tried.length - 1].held, tries: tried.length }
}

const sum = (heights: number[]) => heights.reduce((all, each) => all + each, 0)

describe('the height to spare in a panel made large', () => {
  it('goes to its charts one under the other, each as many times taller, what is around them kept', () => {
    // Two charts, 60 px of words around them.
    const { share, held, tries } = settle(740, [150, 120], (heights) => sum(heights) + 60)

    expect(share).toBeCloseTo((740 - 60) / 270, 2)
    expect(held).toBeLessThanOrEqual(740)
    expect(held).toBeGreaterThan(736)
    expect(tries).toBe(2)
  })

  it('finds by itself that two charts side by side take the room of one', () => {
    const { share, held } = settle(740, [200, 140], (heights) => Math.max(...heights) + 40)

    expect(share).toBeCloseTo(3.5, 1)
    expect(held).toBeGreaterThan(736)
    expect(held).toBeLessThanOrEqual(740)
  })

  it('gives a log the rows a capped table has not', () => {
    // A table of 300 px at most, whatever it is allowed.
    const { held, tries } = settle(760, [160, 180], ([table, log]) => Math.min(table, 300) + log + 80)

    expect(held).toBeGreaterThan(752)
    expect(held).toBeLessThanOrEqual(761)
    expect(tries).toBeLessThanOrEqual(6)
  })

  it('leaves them their own heights where they are more than the room, which scrolls', () => {
    expect(settle(600, [240, 240, 240, 240], sum).share).toBe(1)
  })

  it('makes one smaller where it alone is taller than the room: a phone held on its side', () => {
    const { share, held } = settle(300, [320], (heights) => sum(heights) + 70)

    expect(share).toBeLessThan(1)
    expect(held).toBeGreaterThan(296)
    expect(held).toBeLessThanOrEqual(300)
    // Never to nothing.
    expect(settle(90, [320], (heights) => sum(heights) + 70).share).toBe(0.5)
  })

  it('never makes smaller one whose height it is not told in pixels', () => {
    expect(settle(300, [0], () => 500).share).toBe(1)
  })

  it('stops where nothing grows', () => {
    expect(settle(700, [0], () => 200)).toMatchObject({ tries: 2 })
  })
})
