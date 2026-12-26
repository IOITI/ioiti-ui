// A chart whose parts change together: a series hidden, a moment read, a week passed.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { LineChart } from './LineChart.js'
import { ActivityHeatmap } from './ui/activity-heatmap.js'
import { DonutChart } from './ui/donut-chart.js'

const HOUR = 3_600_000
const data = Array.from({ length: 6 }, (_, index) => ({ t: index * HOUR, web: 10 + index, shop: 40 - index }))
const series = [
  { key: 'web', label: 'Web', color: 'rgb(1, 1, 1)' },
  { key: 'shop', label: 'Shop', color: 'rgb(2, 2, 2)' },
]
const lineOf = (color: string) => document.querySelector(`path[stroke="${color}"]`)
const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

describe.each([false, true])('a series hidden (stacked: %s)', (stacked) => {
  it('fades as the others take its room, and comes back where it is', async () => {
    const user = userEvent.setup()
    render(<LineChart data={data} series={series} stacked={stacked} />)
    await wait(400)
    const before = lineOf('rgb(1, 1, 1)')!.getAttribute('d')
    await user.click(screen.getByRole('button', { name: 'Shop' }))
    // Leaving: still drawn, the legend already says it is not shown.
    expect(lineOf('rgb(2, 2, 2)')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Shop' })).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(lineOf('rgb(2, 2, 2)')).toBeNull())
    await waitFor(() => expect(lineOf('rgb(1, 1, 1)')!.getAttribute('d')).not.toBe(before))
    await user.click(screen.getByRole('button', { name: 'Shop' }))
    expect(lineOf('rgb(2, 2, 2)')).not.toBeNull()
    await wait(500)
    expect(lineOf('rgb(1, 1, 1)')!.getAttribute('d')).toBe(before)
    expect(lineOf('rgb(2, 2, 2)')!.getAttribute('d')).toMatch(/^M/)
  })
})

describe('a moment read', () => {
  const asked = fakeAnimations()

  it('goes on to the next, its dots with it, and fades once nothing is read', async () => {
    const { container } = render(<LineChart data={data} series={series} />)
    const chart = container.querySelector('svg')!
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    const marks = () => container.querySelectorAll('[data-read]')
    expect(marks()).toHaveLength(3)
    asked.length = 0
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    const moves = asked.filter(({ box }) => box.hasAttribute('data-read'))
    expect(moves).toHaveLength(3)
    expect(moves[0].frames[0].transform).toMatch(/^translate\(-\d/)
    fireEvent.blur(chart)
    expect(marks()).toHaveLength(3)
    await waitFor(() => expect(marks()).toHaveLength(0))
  })
})

describe('a week that has passed', () => {
  const asked = fakeAnimations()

  it('pushes the others along', () => {
    const days = (end: string) => <ActivityHeatmap data={[{ date: '2026-12-01', value: 3 }]} endDate={end} weeks={8} />
    const { rerender } = render(days('2026-12-13'))
    asked.length = 0
    rerender(days('2026-12-20'))
    const pushed = asked.filter(({ box }) => box.tagName === 'g')
    expect(pushed).toHaveLength(1)
    expect(pushed[0].frames[0].transform).toMatch(/^translateX\(\d/)
    rerender(days('2026-12-20'))
    expect(asked.filter(({ box }) => box.tagName === 'g')).toHaveLength(1)
  })
})

describe('the figure in the middle of a donut', () => {
  it('does not wait for the one before it to be gone', () => {
    render(<DonutChart data={[{ label: 'Web', value: 3 }, { label: 'Shop', value: 7 }]} animated={false} />)
    fireEvent.focus(screen.getByRole('button', { name: /Shop/ }))
    expect(screen.getAllByText('Shop').length).toBeGreaterThan(2)
  })
})
