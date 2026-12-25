import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useWay } from './way.js'

const ORDER = ['summary', 'lines', 'history']

describe('the side a view comes from', () => {
  it('is after the one before it, or before it, and stays so until another is shown', () => {
    const { result, rerender } = renderHook(({ of }) => useWay(of, ORDER), { initialProps: { of: 'lines' } })
    expect(result.current).toBe(0)
    rerender({ of: 'history' })
    expect(result.current).toBe(1)
    rerender({ of: 'history' })
    expect(result.current).toBe(1)
    rerender({ of: 'summary' })
    expect(result.current).toBe(-1)
  })

  it('is neither for what the order does not hold', () => {
    const { result, rerender } = renderHook(({ of }) => useWay(of, ORDER), { initialProps: { of: 'lines' } })
    rerender({ of: 'elsewhere' })
    expect(result.current).toBe(0)
    rerender({ of: 'summary' })
    expect(result.current).toBe(0)
  })
})
