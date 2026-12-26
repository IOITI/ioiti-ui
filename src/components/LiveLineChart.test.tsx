import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { QueryState } from './status.js'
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

  it('draws no dot before it has a line for it to be the end of', async () => {
    let push = (_value: number) => {}
    const { container } = render(<LiveLineChart initial={[3]} source={(give) => void (push = give)} />)
    const line = () => container.querySelector('svg[role="img"] path[stroke]')!
    const [halo, head] = container.querySelectorAll('svg[role="img"] circle')
    const placed = () => [halo, head].map((dot) => [dot.closest('[visibility="hidden"]') === null, dot.hasAttribute('cx')])
    // One value makes no line: a dot without a place stood at the corner of the chart.
    await act(() => new Promise((resolve) => setTimeout(resolve, 60)))
    expect(line()).not.toHaveAttribute('d')
    expect(placed()).toEqual([[false, false], [false, false]])

    act(() => push(5))
    await waitFor(() => expect(line()).toHaveAttribute('d'))
    expect(placed()).toEqual([[true, true], [true, true]])
  })

  it('no longer says it is live once its values stopped, its figure muted and said stale', async () => {
    const user = userEvent.setup()
    const chart = (stale: boolean) => (
      <LiveLineChart initial={[3, 5]} formatValue={(value) => `${value} ms`} formatChange={(change) => `${change} ms more`} stale={stale} />
    )
    const { rerender } = render(chart(false))
    expect(screen.getByText('5 ms')).toHaveClass('text-foreground')
    expect(screen.getByText('Live')).toBeInTheDocument()

    rerender(chart(true))
    expect(screen.getByText('5 ms')).toHaveClass('text-muted-foreground')
    expect(screen.getByText('5 ms')).toHaveTextContent('5 ms (stale)')
    expect(screen.queryByText('Live')).not.toBeInTheDocument()
    // Named by the word it shows, and still what holds the line to read a moment of it.
    const button = screen.getByRole('button', { name: 'Waiting: pause live updates' })
    expect(button).toHaveTextContent('Waiting')
    await user.click(button)
    expect(screen.getByRole('button', { name: 'Resume live updates' })).toHaveTextContent('Paused')
  })

  it('is told so by the QueryState around it, which knows that the answers stopped', () => {
    const query = { isPending: false, data: 5, dataUpdatedAt: Date.now(), refetch: () => {} }
    const page = (error: Error | null) => (
      <QueryState query={{ ...query, error }} every={5_000}>
        <LiveLineChart initial={[3, 5]} />
      </QueryState>
    )
    const { rerender } = render(page(null))
    expect(screen.getByText('Live')).toBeInTheDocument()

    rerender(page(new Error('The server does not answer')))
    expect(screen.getByText('Waiting')).toBeInTheDocument()
    expect(screen.getByText('5').closest('p')).toHaveTextContent('5 (stale)')
  })
})
