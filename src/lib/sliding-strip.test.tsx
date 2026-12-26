import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { StatusHistory } from '../components/StatusHistory.js'
import { fakeAnimations } from '../test/animations.js'
import type { HealthStatus } from './health.js'
import { movedAlong } from './sliding-strip.js'

describe('by how much a strip moved along', () => {
  it('is told by when its slots start', () => {
    expect(movedAlong(['1', '2', '3', '4'], ['2', '3', '4', '5'])).toBe(1)
    expect(movedAlong(['1', '2', '3', '4'], ['4', '5', '6', '7'])).toBe(3)
    // Hours that come round again: the same names a day later, in other places.
    expect(movedAlong(['22', '23', '00', '01'], ['23', '00', '01', '22'])).toBe(1)
  })

  it('is none for the same slots, for one more at its end, and where none is left', () => {
    expect(movedAlong(['1', '2', '3'], ['1', '2', '3'])).toBe(0)
    expect(movedAlong(['1', '2'], ['1', '2', '3'])).toBe(0)
    expect(movedAlong(['1', '2', '3'], ['7', '8', '9'])).toBe(0)
    expect(movedAlong([], ['1'])).toBe(0)
  })
})

describe('the strip, as an hour passes', () => {
  const asked = fakeAnimations(null)
  const hours = (first: number, down?: number) =>
    Array.from({ length: 4 }, (_, index) => ({ status: (first + index === down ? 'down' : 'ok') as HealthStatus, at: `${first + index}:00` }))
  const strip = () => screen.getByRole('img')

  // Blocks of 20 px, 2 px apart.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return new DOMRect([...(this.parentElement?.children ?? [])].indexOf(this) * 22, 0, 20, 32)
    })
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.documentElement.removeAttribute('data-reduced-motion')
  })

  it('slides by a block, the one that leaves drawn at its start until it is out', async () => {
    const { rerender } = render(<StatusHistory label="API" slots={hours(1, 1)} />)
    rerender(<StatusHistory label="API" slots={hours(2, 1)} />)
    expect(asked).toHaveLength(1)
    expect(asked[0].box).toBe(strip())
    expect(asked[0].frames[0]).toEqual({ transform: 'translateX(22px)' })
    expect(strip().children).toHaveLength(5)
    expect(strip().lastElementChild).toHaveClass('bg-negative')
    expect((strip().lastElementChild as HTMLElement).style.left).toBe('-22px')
    // It is one picture, said as it is now from the first moment.
    expect(strip()).toHaveAccessibleName('API: 4 hours up')
    await vi.waitFor(() => expect(strip().children).toHaveLength(4))
  })

  it('stays where it is when a state changes in its place, and where motion is reduced', () => {
    const { rerender } = render(<StatusHistory label="API" slots={hours(1)} />)
    rerender(<StatusHistory label="API" slots={hours(1, 3)} />)
    expect(asked).toHaveLength(0)
    expect(strip().children[2]).toHaveClass('bg-negative')
    document.documentElement.setAttribute('data-reduced-motion', 'always')
    rerender(<StatusHistory label="API" slots={hours(2, 3)} />)
    expect(asked).toHaveLength(0)
    expect(strip().children).toHaveLength(4)
  })
})
