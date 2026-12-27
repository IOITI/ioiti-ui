import { act } from '@testing-library/react'
import { vi } from 'vitest'

/**
 * A stand-in for the window's width in tests: jsdom lays nothing out and has no `matchMedia`. Every query on a width is
 * answered for a phone's (390px) or a desk's (1280px) window, the others by no; `turn` changes it, as a phone turned does.
 */
export function stubPhone(phone = true) {
  let width = phone ? 390 : 1280
  const listeners = new Map<string, Set<() => void>>()
  // Tailwind's own two ways: from a width up (`min-width`, `width >=`), or under it.
  const matches = (query: string) => {
    const size = /([\d.]+)rem/.exec(query)
    if (!size) return false
    const edge = Number(size[1]) * 16
    return /min-width|>=/.test(query) ? width >= edge : width < edge
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return matches(query)
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.set(query, (listeners.get(query) ?? new Set()).add(listener)),
    removeEventListener: (_: string, listener: () => void) => listeners.get(query)?.delete(listener),
  }))
  return {
    turn(next: boolean) {
      const before = new Map([...listeners.keys()].map((query) => [query, matches(query)]))
      width = next ? 390 : 1280
      act(() => {
        for (const [query, told] of listeners) if (matches(query) !== before.get(query)) for (const listener of [...told]) listener()
      })
    },
    /** How many parts of the page listen for a change of width. */
    listening: () => [...listeners.values()].reduce((sum, told) => sum + told.size, 0),
  }
}
