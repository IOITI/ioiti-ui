import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import type { ChartSpan } from '../lib/chart-group.js'
import { fr } from '../locales/fr.js'
import { ChartGroup } from './ChartGroup.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import type { LineChartProps } from './LineChart.js'
import { Dialog } from './ui/settle-modal.js'

const DAY = 86_400_000
const START = Date.UTC(2026, 9, 1)
const day = (index: number) => START + index * DAY
const DAYS = Array.from({ length: 11 }, (_, index) => ({ t: day(index), a: 100 + index * 3, b: 60 - index }))
const chartOf = (props: Partial<LineChartProps> = {}) => (
  <LineChart aria-label="Orders" data={DAYS} series={[{ key: 'a', label: 'Orders' }]} overview animated={false} {...props} />
)

// The strip 108 px wide where jsdom gives none, 4 px of them on each side for its grips: ten a day.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 108, height: 36, right: 108, bottom: 36, x: 0, y: 0, toJSON: () => ({}) })
})
afterEach(() => vi.restoreAllMocks())
const pixel = (index: number) => 4 + index * 10

const edges = (chart = 0) => screen.getAllByRole<HTMLInputElement>('slider').slice(chart * 2, chart * 2 + 2)
/** The two days its thumbs stand at. */
const window_ = (chart = 0) => edges(chart).map((edge) => Number(edge.value))
/** Where the window is seen, in days. */
const seen = () => {
  const { style } = strip()
  return ['--shown-from', '--shown-to'].map((name) => Math.round(Number(style.getPropertyValue(name)) * 1000) / 100)
}
const strip = (chart = 0) => edges(chart)[0].closest<HTMLElement>('[role="presentation"]')!
const caption = (chart = 0) => screen.getAllByRole('table')[chart].querySelector('caption')?.textContent
const ticks = () => [...screen.getAllByRole('img')[0].querySelectorAll('text')].map((each) => each.textContent)

const pointer = (type: 'Down' | 'Move' | 'Up' | 'Cancel', at: number, pointerType = 'mouse', chart = 0) =>
  fireEvent[`pointer${type}`](strip(chart), { clientX: pixel(at), pointerId: 1, pointerType, isPrimary: true, button: 0 })
/** Held at a day, taken to others, and let go of at the last one. */
const drag = (from: number, ...to: number[]) => {
  pointer('Down', from)
  for (const at of to) pointer('Move', at)
  pointer('Up', to.at(-1) ?? from)
}
const frames = async (count = 3) => {
  for (let each = 0; each < count; each++) await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))
}

describe('the strip under a LineChart', () => {
  it('has all of it, its window as wide as what is shown, each edge a slider that says its moment', async () => {
    const { container, rerender } = render(chartOf())
    const [from, to] = edges()
    expect(from).toHaveAccessibleName('Stretch shown, from')
    expect(to).toHaveAccessibleName('Stretch shown, to')
    expect(screen.getByRole('group', { name: 'Orders' })).toContainElement(from)
    expect([from, to].map((edge) => edge.getAttribute('aria-valuetext'))).toEqual(['01 Oct 2026', '11 Oct 2026'])
    expect(window_()).toEqual([0, 10])
    await expectAccessible(container)

    rerender(chartOf({ span: { from: day(2), to: day(5) } }))
    expect(window_()).toEqual([2, 5])
    expect(seen()).toEqual([2, 5])
    // Its line stays the whole one.
    const lines = strip().querySelectorAll('path')
    expect(lines).toHaveLength(1)
    expect(lines[0].getAttribute('d')?.match(/C/g)).toHaveLength(10)
  })

  it('moves along by its middle, the page told once, where it is let go of', async () => {
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange }))
    pointer('Down', 3.5)
    pointer('Move', 5)
    pointer('Move', 6.6)
    await frames()
    // Followed to the pixel, its thumbs on moments it has.
    expect(seen()).toEqual([5.1, 8.1])
    expect(window_()).toEqual([5, 8])
    expect(onSpanChange).not.toHaveBeenCalled()
    pointer('Up', 6.6)
    expect(onSpanChange.mock.calls).toEqual([[{ from: day(5), to: day(8) }]])
    expect(seen()).toEqual([5, 8])
    expect(caption()).toBe('Orders. From 06 Oct 2026 to 09 Oct 2026')
  })

  it('has its chart follow the hand, and the scale of its values a few times a second', async () => {
    render(chartOf({ defaultSpan: { from: day(0), to: day(2) } }))
    const line = () => screen.getByRole('img').querySelector('path[stroke]')!.getAttribute('d')
    const [before, scale] = [line(), ticks()]
    expect(scale).toContain('106')
    pointer('Down', 1)
    pointer('Move', 2)
    pointer('Move', 9)
    await frames()
    expect(line()).not.toBe(before)
    expect(ticks()).toEqual(scale)
    await waitFor(() => expect(ticks()).toContain('130'))
    // Its table is written again once it is let go of.
    pointer('Up', 9)
    expect(caption()).toBe('Orders. From 09 Oct 2026 to 11 Oct 2026')
  })

  it('widens and narrows by an edge, never to fewer than two moments', () => {
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(4), to: day(7) }, onSpanChange }))
    drag(7, 8, 9.2)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(4), to: day(9) })
    drag(4, 3, 0.8)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(1), to: day(9) })
    drag(1, 5, 30)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(8), to: day(9) })
    drag(9, 10, 40)
    drag(8, 4, -20)
    // As wide as all there is, it is the whole.
    expect(onSpanChange).toHaveBeenLastCalledWith(null)
    expect(window_()).toEqual([0, 10])
  })

  it('comes where it is pressed beside, as long as it was, and goes on with the hand', () => {
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(0), to: day(2) }, onSpanChange }))
    drag(7)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(6), to: day(8) })
    // Against the end, it stops there.
    drag(9.8)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(8), to: day(10) })
    drag(4, 3, 2)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(1), to: day(3) })
    expect(onSpanChange).toHaveBeenCalledTimes(3)
  })

  it('is drawn anew across it where all of it is shown, and given back by a double click', async () => {
    const onSpanChange = vi.fn()
    render(chartOf({ onSpanChange }))
    drag(5)
    expect(onSpanChange).not.toHaveBeenCalled()
    drag(6, 5, 2.9)
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(3), to: day(6) })
    fireEvent.doubleClick(strip())
    expect(onSpanChange).toHaveBeenLastCalledWith(null)
    expect(window_()).toEqual([0, 10])
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Whole period' })).not.toBeInTheDocument())
  })

  it('says to a screen reader what a hand chose, not what the keys did, whose thumb says it', async () => {
    const user = userEvent.setup()
    render(chartOf({ defaultSpan: { from: day(2), to: day(5) } }))
    const said = () => [...document.querySelectorAll('[aria-live]')].map((region) => region.textContent).join('')
    drag(3.5, 5, 6.5)
    await waitFor(() => expect(said()).toBe('From 06 Oct 2026 to 09 Oct 2026'))
    act(() => edges()[0].focus())
    await user.keyboard('{ArrowRight}')
    expect(caption()).toBe('Orders. From 07 Oct 2026 to 09 Oct 2026')
    await frames(10)
    expect(said()).toBe('From 06 Oct 2026 to 09 Oct 2026')
  })

  it('goes back where it was at Escape, heard before the dialog that holds it, or as the browser takes the pointer', async () => {
    const [onSpanChange, onClose] = [vi.fn(), vi.fn()]
    render(
      <Dialog open onOpenChange={onClose} title="A day">
        {chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange })}
      </Dialog>,
    )
    pointer('Down', 3.5)
    pointer('Move', 6)
    pointer('Move', 7)
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    expect(seen()).toEqual([2, 5])
    pointer('Move', 9)
    pointer('Up', 9)
    await frames()
    expect(window_()).toEqual([2, 5])

    pointer('Down', 3.5, 'touch')
    pointer('Move', 6, 'touch')
    pointer('Cancel', 6, 'touch')
    expect(window_()).toEqual([2, 5])
    expect(onSpanChange).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays where it is under a finger that scrolls the page, and comes to one that taps', () => {
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(0), to: day(2) }, onSpanChange }))
    pointer('Down', 7, 'touch')
    expect(window_()).toEqual([0, 2])
    pointer('Cancel', 7, 'touch')
    expect(window_()).toEqual([0, 2])
    pointer('Down', 7, 'touch')
    pointer('Up', 7, 'touch')
    expect(onSpanChange.mock.calls).toEqual([[{ from: day(6), to: day(8) }]])
  })

  it('goes back to what the page shows where it refuses what was chosen', async () => {
    render(chartOf({ span: { from: day(2), to: day(5) }, onSpanChange: () => {} }))
    drag(3.5, 5, 6.5)
    expect(window_()).toEqual([5, 8])
    await waitFor(() => expect(window_()).toEqual([2, 5]))
    expect(seen()).toEqual([2, 5])
    expect(caption()).toBe('Orders. From 03 Oct 2026 to 06 Oct 2026')
  })

  it('glides where it is sent, its chart with it, and stands there once the page has it', async () => {
    render(<StrictMode>{chartOf({ animated: true, defaultSpan: { from: day(0), to: day(2) } })}</StrictMode>)
    pointer('Down', 8)
    pointer('Up', 8)
    expect(caption()).toBe('Orders. From 08 Oct 2026 to 10 Oct 2026')
    await frames(4)
    const [from] = seen()
    expect(from).toBeGreaterThan(0)
    expect(from).toBeLessThan(7)
    await waitFor(() => expect(seen()).toEqual([7, 9]))
    await act(() => new Promise((resolve) => setTimeout(resolve, 450)))
    expect(seen()).toEqual([7, 9])
  })

  it('has nothing to choose where it has two moments, and nothing at all without any', () => {
    const { rerender } = render(chartOf({ data: DAYS.slice(0, 2) }))
    expect(edges().every((edge) => edge.disabled)).toBe(true)
    drag(0, 5, 9)
    expect(window_()).toEqual([0, 1])
    rerender(chartOf({ data: [] }))
    expect(screen.queryAllByRole('slider')).toEqual([])
  })

  it('leaves out a line its legend hides, and stacks the others again', async () => {
    const user = userEvent.setup()
    render(chartOf({ stacked: true, series: [{ key: 'a', label: 'Search' }, { key: 'b', label: 'Mail' }] }))
    expect(strip().querySelectorAll('path')).toHaveLength(4)
    await user.click(screen.getByRole('button', { name: 'Search' }))
    await waitFor(() => expect(strip().querySelectorAll('path')).toHaveLength(2))
  })
})

describe('the edges of the window, by the keys', () => {
  it('go a moment, a tenth or to the end, the page told once the key is let go of', async () => {
    const user = userEvent.setup()
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange }))
    const [from, to] = edges()
    act(() => from.focus())
    await user.keyboard('{ArrowRight>3}')
    expect(window_()).toEqual([4, 5])
    expect(from).toHaveAttribute('aria-valuetext', '05 Oct 2026')
    expect(onSpanChange).not.toHaveBeenCalled()
    await user.keyboard('{/ArrowRight}')
    expect(onSpanChange.mock.calls).toEqual([[{ from: day(4), to: day(5) }]])
    expect(from).toHaveFocus()

    await user.keyboard('{Home}')
    expect(window_()).toEqual([0, 5])
    await user.tab()
    expect(to).toHaveFocus()
    await user.keyboard('{PageUp}')
    expect(window_()).toEqual([0, 6])
    await user.keyboard('{End}')
    expect(onSpanChange).toHaveBeenLastCalledWith(null)
    expect(onSpanChange).toHaveBeenCalledTimes(4)
  })

  it('go both with Shift, as long as they were, and stop at the ends', async () => {
    const user = userEvent.setup()
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange }))
    act(() => edges()[1].focus())
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(1), to: day(4) })
    await user.keyboard('{Shift>}{End}{/Shift}')
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(7), to: day(10) })
    onSpanChange.mockClear()
    // Nowhere to go: nothing to tell.
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(onSpanChange).not.toHaveBeenCalled()
  })

  it('are told as the focus leaves too, and by a screen reader’s own command', () => {
    const onSpanChange = vi.fn()
    render(chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange }))
    const [from, to] = edges()
    act(() => from.focus())
    fireEvent.keyDown(from, { key: 'ArrowRight' })
    act(() => from.blur())
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(3), to: day(5) })
    fireEvent.change(to, { target: { value: '8' } })
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(3), to: day(8) })
    // Past the other edge, it stops beside it.
    fireEvent.change(to, { target: { value: '0' } })
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(3), to: day(4) })
  })

  it('are given up as the chart leaves the page', () => {
    const onSpanChange = vi.fn()
    const { unmount } = render(chartOf({ defaultSpan: { from: day(2), to: day(5) }, onSpanChange }))
    act(() => edges()[0].focus())
    fireEvent.keyDown(edges()[0], { key: 'ArrowRight' })
    unmount()
    expect(onSpanChange.mock.calls.length).toBeLessThan(2)
  })
})

describe('the strip in a ChartGroup', () => {
  function Two({ onSpanChange }: { onSpanChange: (span: ChartSpan | null) => void }) {
    const [span, setSpan] = useState<ChartSpan | null>({ from: day(0), to: day(2) })
    return (
      <ChartGroup
        span={span}
        onSpanChange={(next) => {
          setSpan(next)
          onSpanChange(next)
        }}
      >
        {chartOf({ 'aria-label': 'Orders' })}
        {chartOf({ 'aria-label': 'Returns', overview: false, series: [{ key: 'b', label: 'Returns' }] })}
      </ChartGroup>
    )
  }

  it('leads all its charts, which are told once', async () => {
    const onSpanChange = vi.fn()
    render(<Two onSpanChange={onSpanChange} />)
    const line = (name: string) => screen.getByRole('img', { name }).querySelector('path[stroke]')!.getAttribute('d')
    const before = ['Orders', 'Returns'].map(line)
    pointer('Down', 1)
    pointer('Move', 3)
    pointer('Move', 6)
    await frames()
    expect(['Orders', 'Returns'].map((name, index) => line(name) === before[index])).toEqual([false, false])
    expect(onSpanChange).not.toHaveBeenCalled()
    pointer('Up', 6)
    expect(onSpanChange.mock.calls).toEqual([[{ from: day(5), to: day(7) }]])
    expect([caption(0), caption(1)]).toEqual(['Orders. From 06 Oct 2026 to 08 Oct 2026', 'Returns. From 06 Oct 2026 to 08 Oct 2026'])
  })

  it('has a stretch of its own where the group has none', () => {
    render(
      <ChartGroup>
        {chartOf()}
        {chartOf({ 'aria-label': 'Returns' })}
      </ChartGroup>,
    )
    drag(2, 4, 6)
    expect([window_(0), window_(1)]).toEqual([[2, 6], [0, 10]])
  })
})

it('names its strip and its moments in French', () => {
  render(
    <IoitiProvider locale="fr-FR" messages={fr}>
      {chartOf({ defaultSpan: { from: day(2), to: day(4) }, 'aria-label': 'Commandes' })}
    </IoitiProvider>,
  )
  const group = within(screen.getByRole('group', { name: 'Commandes' }))
  expect(group.getAllByRole('slider').map((edge) => edge.getAttribute('aria-label'))).toEqual(['Période affichée, de', 'Période affichée, à'])
  expect(edges()[0]).toHaveAttribute('aria-valuetext', '03 oct. 2026')
})
