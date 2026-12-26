import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { beside, createPlayed, periodText } from './played.js'

const NOON = Date.UTC(2026, 9, 12, 12)
const HOUR = 3_600_000
const DAY = 24 * HOUR

describe('the moment played', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] }))
  afterEach(() => vi.useRealTimers())

  it('is told each time it changes, and to what renders four times a second at most, its first and its last at once', () => {
    const played = createPlayed()
    const [each, slowly] = [vi.fn(), vi.fn()]
    played.subscribe(each)
    const stop = played.slowly.subscribe(() => slowly(played.slowly.read()))
    vi.advanceTimersByTime(1000)

    for (let frame = 0; frame <= 60; frame++) {
      played.set(frame)
      vi.advanceTimersByTime(1000 / 60)
    }
    expect(each).toHaveBeenCalledTimes(61)
    expect(slowly.mock.calls[0]).toEqual([0])
    expect(slowly.mock.calls.length).toBeLessThanOrEqual(6)
    expect(slowly.mock.calls.length).toBeGreaterThanOrEqual(4)

    // Where it stops is told too, a little later; and all of it shown again, at once.
    vi.advanceTimersByTime(250)
    expect(slowly).toHaveBeenLastCalledWith(60)
    played.set(null)
    expect(slowly).toHaveBeenLastCalledWith(null)

    const told = slowly.mock.calls.length
    played.set(null)
    expect(slowly).toHaveBeenCalledTimes(told)
    stop()
    played.set(5)
    vi.advanceTimersByTime(1000)
    expect(slowly).toHaveBeenCalledTimes(told)
    // What reads it later has it as it is then.
    expect(played.slowly.read()).toBe(5)
  })

  it('steps by the points of the finest of its charts, as long as that one is there', () => {
    const played = createPlayed()
    expect(played.points()).toEqual([])
    played.follow(() => [NOON, NOON + DAY])
    const gone = played.follow(() => [NOON, NOON + HOUR, NOON + 2 * HOUR])
    played.follow(() => [NOON])
    expect(played.points()).toEqual([NOON, NOON + HOUR, NOON + 2 * HOUR])
    gone()
    expect(played.points()).toEqual([NOON, NOON + DAY])
  })
})

describe('the point beside a moment', () => {
  const POINTS = [0, 10, 20, 30]

  it('is the one it holds, the next or the one before', () => {
    expect([beside(POINTS, 15, 0, 0, 30), beside(POINTS, 15, 1, 0, 30), beside(POINTS, 15, -1, 0, 30)]).toEqual([10, 20, 10])
    expect([beside(POINTS, 20, 0, 0, 30), beside(POINTS, 20, 1, 0, 30), beside(POINTS, 20, -1, 0, 30)]).toEqual([20, 30, 10])
  })

  it('is the end of the period past the last of them in it, and none where they say nothing', () => {
    expect(beside(POINTS, 20, 1, 5, 25)).toBe(25)
    expect(beside(POINTS, 10, -1, 5, 25)).toBe(5)
    expect(beside(POINTS, 7, 0, 5, 25)).toBeNull()
    expect(beside([], 7, 1, 5, 25)).toBeNull()
    expect(beside(POINTS, 50, 1, 40, 60)).toBeNull()
  })
})

describe('a moment of a period in words', () => {
  const words = (to: number, { locale = 'en-GB', from = NOON, timeZone = 'UTC' } = {}) => periodText({ from, to, timeZone, locale, hourCycle: locale === 'en-US' ? 'h12' : 'h23' })(from)

  it('is its time within a day, to the second in a short one', () => {
    expect(words(NOON + 3 * HOUR)).toBe('12:00')
    expect(words(NOON + HOUR / 4)).toBe('12:00:00')
    expect(words(NOON + 3 * HOUR, { timeZone: 'Europe/Paris' })).toBe('14:00')
    expect(words(NOON + 3 * HOUR, { locale: 'en-US' })).toMatch(/^12:00\sPM$/)
  })

  it('is its day where the ends are whole days apart, over a change of clock too, else both', () => {
    expect(words(NOON + 30 * DAY)).toBe('12 Oct 2026')
    // In Paris, the 25th has an hour more.
    expect(words(Date.UTC(2026, 9, 31, 23), { from: Date.UTC(2026, 9, 11, 22), timeZone: 'Europe/Paris' })).toBe('12 Oct 2026')
    expect(words(NOON + 30 * HOUR)).toBe('12 Oct, 12:00')
    expect(words(NOON + 30 * DAY, { locale: 'fr-FR' })).toBe('12 oct. 2026')
  })
})
