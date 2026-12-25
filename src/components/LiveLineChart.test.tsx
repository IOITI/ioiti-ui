import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { LiveLineChart } from './ui/live-line-chart.js'

describe('a chart whose values come one after another', () => {
  it('beats once for each, on its button and at the head of its line, and not while it is paused', async () => {
    const user = userEvent.setup()
    let push = (_value: number) => {}
    const { container } = render(<LiveLineChart initial={[3, 5]} source={(give) => void (push = give)} />)
    const button = screen.getByRole('button', { name: 'Pause live updates' })
    const ring = () => button.querySelector('[data-beat]')
    const halo = () => container.querySelector('svg[role="img"] circle')!
    const ends = (element: Element) => act(() => void element.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true })))
    expect(ring()).toBeNull()
    expect(halo()).not.toHaveClass('motion-safe:animate-beat')

    // The same value again is a value still.
    for (const value of [5, 5]) {
      act(() => push(value))
      expect(ring()).not.toBeNull()
      expect(halo()).toHaveClass('opacity-0', 'motion-safe:animate-beat')
      ends(ring()!)
      ends(halo())
      expect(ring()).toBeNull()
      expect(halo()).not.toHaveClass('motion-safe:animate-beat')
    }

    await user.click(button)
    act(() => push(6))
    expect(ring()).toBeNull()
    expect(halo()).not.toHaveClass('motion-safe:animate-beat')
  })
})
