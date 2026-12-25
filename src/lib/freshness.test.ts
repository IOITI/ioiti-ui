import { describe, expect, it } from 'vitest'

import { freshnessOf } from './freshness.js'

const EVERY = 5_000
const NOW = 1_000_000
/** What is said of an answer *age* old, waited for since the page opened, long ago. */
const aged = (age: number, given = {}) => freshnessOf({ at: NOW - age, every: EVERY, since: 0, now: NOW, ...given })

describe('how fresh a page’s figures are', () => {
  it('is live under two intervals, late from two, cut off from six', () => {
    expect([0, 9_999, 10_000, 29_999, 30_000].map((age) => aged(age))).toEqual(['live', 'live', 'late', 'late', 'cut'])
  })

  it('is cut off as soon as what gives them failed or closed, however fresh the last answer', () => {
    expect(aged(0, { failed: true })).toBe('cut')
    expect(freshnessOf({ at: null, failed: true, since: NOW, now: NOW })).toBe('cut')
  })

  it('claims nothing before a first answer, then that none came', () => {
    const waited = (time: number) => freshnessOf({ at: null, every: EVERY, since: NOW - time, now: NOW })
    expect([0, 29_999, 30_000].map(waited)).toEqual(['waiting', 'waiting', 'cut'])
  })

  it('claims nothing of an old answer while the next is asked for: a page opened again, a tab shown again', () => {
    const back = (time: number) => aged(3_600_000, { since: NOW - time })
    expect([0, 9_999, 10_000, 30_000].map(back)).toEqual(['waiting', 'waiting', 'late', 'cut'])
    // One recent enough is live as it is.
    expect(aged(3_000, { since: NOW })).toBe('live')
  })

  it('counts nothing where answers come at no pace of their own', () => {
    expect(freshnessOf({ at: 1, since: 0, now: NOW })).toBe('live')
    expect(freshnessOf({ at: null, since: 0, now: NOW })).toBe('waiting')
  })

  it('takes a moment a little ahead of the clock as now', () => {
    expect(aged(-800)).toBe('live')
  })
})
