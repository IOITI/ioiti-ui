import { readFileSync } from 'node:fs'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { mark, MARK_MS, unmark } from './mark.js'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('the mark of what changed by itself', () => {
  it('is an attribute, there for as long as the stylesheet draws it, then gone', () => {
    const row = document.createElement('tr')
    mark(row, 'arrived')
    expect(row).toHaveAttribute('data-arrived')

    vi.advanceTimersByTime(MARK_MS - 1)
    expect(row).toHaveAttribute('data-arrived')
    vi.advanceTimersByTime(1)
    expect(row).not.toHaveAttribute('data-arrived')
  })

  it('lasts as long as its animations: taken away before their end, it would go at once', () => {
    const css = readFileSync('src/styles/motion.css', 'utf8')
    const lengths = [...css.matchAll(/ioiti-mark-\w+ (\d+)ms/g)].map(([, length]) => Number(length))
    expect(lengths.length).toBeGreaterThanOrEqual(5)
    expect(new Set(lengths)).toEqual(new Set([MARK_MS]))
  })

  it('starts again when the same is marked once more: its first end no longer takes it away', () => {
    const part = document.createElement('section')
    mark(part, 'landed')
    vi.advanceTimersByTime(MARK_MS - 400)
    mark(part, 'landed')

    vi.advanceTimersByTime(400)
    expect(part).toHaveAttribute('data-landed')
    vi.advanceTimersByTime(MARK_MS - 400)
    expect(part).not.toHaveAttribute('data-landed')
  })

  it('ends with the last where one is led to a row that has just come: the first end takes neither away', () => {
    const row = document.createElement('tr')
    mark(row, 'arrived')
    vi.advanceTimersByTime(1000)
    mark(row, 'landed')

    vi.advanceTimersByTime(MARK_MS - 1000)
    expect(row).toHaveAttribute('data-landed')
    vi.advanceTimersByTime(1000)
    expect(row.getAttributeNames()).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('is taken away at once when asked, whichever it was', () => {
    const row = document.createElement('tr')
    mark(row, 'arrived')
    unmark(row)
    expect(row.getAttributeNames()).toEqual([])
    // Nothing is left to happen to it.
    expect(vi.getTimerCount()).toBe(0)
  })
})
