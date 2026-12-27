import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createHeld } from './held-span.js'
import { motionTransitions } from './motion-tokens.js'

const frames = async (count = 2) => {
  for (let each = 0; each < count; each++) await new Promise((resolve) => requestAnimationFrame(resolve))
}
const REST = { from: 0, to: 10 }

describe('the stretch that is held', () => {
  it('is where the hand has it at the next frame, told once however often the hand moves', async () => {
    const held = createHeld()
    const told = vi.fn()
    held.subscribe(told)
    held.move({ from: 1, to: 11 })
    held.move({ from: 2, to: 12 })
    expect(told).not.toHaveBeenCalled()
    await frames()
    expect(told).toHaveBeenCalledTimes(1)
    expect(held.read()).toEqual({ at: { from: 2, to: 12 }, to: { from: 2, to: 12 } })
    held.drop()
    expect(held.read()).toBeNull()
  })

  it('goes where it is sent from where it is seen, and on with the hand meanwhile', async () => {
    const held = createHeld()
    const seen: number[] = []
    held.subscribe(() => seen.push(held.read()?.at.from ?? NaN))
    held.send({ from: 100, to: 110 }, REST, motionTransitions.easeFast)
    expect(held.read()).toEqual({ at: REST, to: { from: 100, to: 110 } })
    await frames(3)
    held.move({ from: 200, to: 210 })
    await vi.waitFor(() => expect(held.read()?.at).toEqual({ from: 200, to: 210 }))
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
    expect(seen.filter((each) => each > 0 && each < 200).length).toBeGreaterThan(3)
  })

  it('is there at once without a way, as where motion is reduced', () => {
    const held = createHeld()
    held.send({ from: 100, to: 110 }, REST, null)
    expect(held.read()?.at).toEqual({ from: 100, to: 110 })
  })
})

describe('what renders of it', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
  afterEach(() => vi.useRealTimers())

  it('is told a few times a second, one after another, and all at once as it ends', () => {
    const held = createHeld()
    const turns = [held.turn(), held.turn()]
    const told = turns.map((turn) => {
      const hear = vi.fn()
      turn.subscribe(hear)
      return hear
    })
    held.send({ from: 1, to: 11 }, REST, null)
    expect(turns.map((turn) => turn.read())).toEqual([null, null])
    vi.advanceTimersByTime(100)
    expect(turns.map((turn) => turn.read())).toEqual([{ from: 1, to: 11 }, null])
    vi.advanceTimersByTime(100)
    expect(turns.map((turn) => turn.read())).toEqual([{ from: 1, to: 11 }, { from: 1, to: 11 }])
    // Held still, it has nothing to tell.
    vi.advanceTimersByTime(2000)
    expect(told.map((hear) => hear.mock.calls.length)).toEqual([1, 1])

    held.drop()
    expect(turns.map((turn) => turn.read())).toEqual([null, null])
    vi.advanceTimersByTime(2000)
    expect(told.map((hear) => hear.mock.calls.length)).toEqual([2, 2])
  })

  it('is told at once where it is let go of, which stands a while for the page to take it', () => {
    const held = createHeld()
    const turn = held.turn()
    turn.subscribe(() => {})
    held.send({ from: 1.2, to: 11.2 }, REST, null)
    held.letGo({ from: 1, to: 11 }, { from: 1.2, to: 11.2 }, null)
    expect(turn.read()).toEqual({ from: 1, to: 11 })
    expect(held.read()?.at).toEqual({ from: 1, to: 11 })
    vi.advanceTimersByTime(399)
    expect(held.read()).not.toBeNull()
    vi.advanceTimersByTime(1)
    expect(held.read()).toBeNull()
    expect(turn.read()).toBeNull()

    // Taken again meanwhile, it is held on.
    held.letGo({ from: 1, to: 11 }, REST, null)
    held.send({ from: 5, to: 15 }, REST, null)
    vi.advanceTimersByTime(2000)
    expect(held.read()?.to).toEqual({ from: 5, to: 15 })
  })

  it('has who comes meanwhile know of it, and forgets who goes', () => {
    const held = createHeld()
    held.send({ from: 1, to: 11 }, REST, null)
    const turn = held.turn()
    const hear = vi.fn()
    const stop = turn.subscribe(hear)
    expect(turn.read()).toEqual({ from: 1, to: 11 })
    stop()
    held.drop()
    vi.advanceTimersByTime(2000)
    expect(hear).not.toHaveBeenCalled()
  })
})
