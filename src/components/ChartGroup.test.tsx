import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { charts } from '../../test/fake-charts.js'
import { CandlestickChart } from '../candles/CandlestickChart.js'
import { fr } from '../locales/fr.js'
import { ChartGroup } from './ChartGroup.js'
import { FanChart } from './FanChart.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import type { LineChartProps } from './LineChart.js'

const DAY = 86_400_000
const START = Date.UTC(2026, 9, 1)
const day = (index: number) => START + index * DAY
const DAYS = Array.from({ length: 10 }, (_, index) => ({ t: day(index), a: 100 + index }))
const SERIES = [{ key: 'a', label: 'Orders' }]
const line = (props: Partial<LineChartProps> = {}) => <LineChart aria-label="Orders" data={DAYS} series={SERIES} animated={false} {...props} />

// The plot, 100 px wide where jsdom gives none: a tenth of it is more than a day's.
const plotOf = (chart: HTMLElement) => [...chart.querySelectorAll('rect')].at(-1)!
beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 90, height: 100, right: 90, bottom: 100, x: 0, y: 0, toJSON: () => ({}) })
})
afterEach(() => vi.restoreAllMocks())

const drag = (chart: HTMLElement, from: number, to: number, pointerType = 'mouse') => {
  const plot = plotOf(chart)
  const at = (clientX: number) => ({ clientX, pointerId: 1, pointerType, isPrimary: true, button: 0 })
  fireEvent.pointerDown(plot, at(from))
  fireEvent.pointerMove(plot, at((from + to) / 2))
  fireEvent.pointerMove(plot, at(to))
  return { drop: () => fireEvent.pointerUp(plot, at(to)) }
}

describe('a stretch of a LineChart', () => {
  it('is chosen by dragging across it, its ends on moments it has, and given back by its button', async () => {
    const user = userEvent.setup()
    const onSpanChange = vi.fn()
    const { container } = render(line({ onSpanChange }))
    const chart = screen.getByRole('img')
    drag(chart, 21, 51).drop()
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(2), to: day(5) })
    expect(screen.getByRole('table')).toHaveAccessibleName('Orders. From 03 Oct 2026 to 06 Oct 2026')
    await expectAccessible(container)
    await user.click(screen.getByRole('button', { name: 'Whole period' }))
    expect(onSpanChange).toHaveBeenLastCalledWith(null)
    expect(screen.getByRole('table')).toHaveAccessibleName('Orders')
    await waitFor(() => expect(screen.queryByRole('button')).not.toBeInTheDocument())
  })

  it('is not chosen by a press, by a drag Escape gave up, nor in a chart that was not asked', () => {
    const onSpanChange = vi.fn()
    const { unmount } = render(line({ onSpanChange }))
    drag(screen.getByRole('img'), 21, 23).drop()
    const given = drag(screen.getByRole('img'), 21, 61)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    given.drop()
    expect(onSpanChange).not.toHaveBeenCalled()
    unmount()
    render(line())
    drag(screen.getByRole('img'), 21, 61).drop()
    expect(screen.getByRole('table')).toHaveAccessibleName('Orders')
  })

  it('is read by a finger that moves, and chosen by one that held first', () => {
    vi.useFakeTimers()
    try {
      const onSpanChange = vi.fn()
      render(line({ onSpanChange }))
      const chart = screen.getByRole('img')
      drag(chart, 21, 61, 'touch').drop()
      expect(onSpanChange).not.toHaveBeenCalled()
      const at = (clientX: number) => ({ clientX, pointerId: 2, pointerType: 'touch', isPrimary: true, button: 0 })
      fireEvent.pointerDown(plotOf(chart), at(21))
      act(() => void vi.advanceTimersByTime(400))
      fireEvent.pointerMove(plotOf(chart), at(61))
      fireEvent.pointerUp(plotOf(chart), at(61))
      expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(2), to: day(6) })
    } finally {
      vi.useRealTimers()
    }
  })

  it('is extended by the keys, gone to by Enter, and left a step at a time by Escape', async () => {
    const user = userEvent.setup()
    const onSpanChange = vi.fn()
    render(line({ onSpanChange }))
    await user.tab()
    await user.keyboard('{ArrowRight}{ArrowRight}{Shift>}{ArrowRight}{ArrowRight}{/Shift}{Enter}')
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(1), to: day(3) })
    // The arrows keep within what is shown.
    await user.keyboard('{End}{ArrowRight}')
    expect(screen.getAllByText('04 Oct 2026').length).toBeGreaterThan(1)
    onSpanChange.mockClear()
    await user.keyboard('{Escape}')
    expect(onSpanChange).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(onSpanChange).toHaveBeenLastCalledWith(null)
  })

  it('is held by the page, and the whole where it has fewer than two moments', () => {
    const { rerender } = render(line({ span: { from: day(2), to: day(4) } }))
    drag(screen.getByRole('img'), 0, 40).drop()
    expect(screen.getByRole('table')).toHaveAccessibleName('Orders. From 03 Oct 2026 to 05 Oct 2026')
    rerender(line({ span: { from: day(40), to: day(44) } }))
    expect(screen.getByRole('table')).toHaveAccessibleName('Orders')
  })

  it('is said in French', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        {line({ defaultSpan: { from: day(2), to: day(4) } })}
      </IoitiProvider>,
    )
    expect(screen.getByRole('button', { name: 'Toute la période' })).toBeInTheDocument()
    expect(screen.getByRole('table').querySelector('caption')).toHaveTextContent(/Du 0?3 oct\. 2026 au 0?5 oct\. 2026/)
  })
})

describe('ChartGroup', () => {
  const values = (chart: HTMLElement) => [...chart.parentElement!.querySelectorAll('li span.text-foreground')].map((each) => each.textContent)

  it('reads in each the moment pointed at in one, but where one has nothing near it', () => {
    const later = DAYS.map((point) => ({ ...point, t: point.t + 30 * DAY }))
    render(
      <ChartGroup>
        {line()}
        {line({ 'aria-label': 'Returns', data: DAYS.map((point) => ({ ...point, a: point.a + 100 })) })}
        {line({ 'aria-label': 'Later', data: later })}
        <FanChart aria-label="Expected" animated={false} data={DAYS.map(({ t, a }) => ({ x: t, a: a + 200 }))} bands={[]} lines={[{ key: 'a', label: 'Expected' }]} />
      </ChartGroup>,
    )
    const [orders, returns, after, expected] = screen.getAllByRole('img')
    fireEvent.pointerMove(plotOf(orders), { clientX: 31, pointerType: 'mouse' })
    expect(values(orders)).toEqual(['103'])
    expect(values(returns)).toEqual(['203'])
    expect(values(after)).toEqual([])
    expect(values(expected)).toEqual(['303'])
    // A press on another is read there, not let go of by the first.
    fireEvent.pointerDown(plotOf(returns), { clientX: 51, pointerType: 'touch' })
    expect(returns.querySelectorAll('circle')).toHaveLength(1)
    expect(values(orders)).toEqual(['105'])
  })

  it('chooses in every line chart the stretch chosen in one', () => {
    const onSpanChange = vi.fn()
    render(
      <ChartGroup defaultSpan={null} onSpanChange={onSpanChange}>
        {line()}
        {line({ 'aria-label': 'Returns' })}
      </ChartGroup>,
    )
    drag(screen.getAllByRole('img')[0], 21, 51).drop()
    expect(onSpanChange).toHaveBeenLastCalledWith({ from: day(2), to: day(5) })
    expect(screen.getAllByRole('table').map((table) => table.querySelector('caption')!.textContent)).toEqual([
      'Orders. From 03 Oct 2026 to 06 Oct 2026',
      'Returns. From 03 Oct 2026 to 06 Oct 2026',
    ])
  })

  it('leads the candles’ crosshair, and is led by it', async () => {
    const onRead = vi.fn()
    render(
      <ChartGroup>
        {line()}
        <CandlestickChart onRead={onRead} data={DAYS.map(({ t, a }) => ({ t, open: a, high: a, low: a, close: a }))} />
      </ChartGroup>,
    )
    const orders = screen.getAllByRole('img')[0]
    fireEvent.pointerMove(plotOf(orders), { clientX: 31, pointerType: 'mouse' })
    const candles = charts.at(-1)!
    expect(candles.crosshair).toEqual({ price: 103, time: day(3) / 1000 })
    expect(onRead).toHaveBeenLastCalledWith(day(3))
    fireEvent.pointerLeave(plotOf(orders), { pointerType: 'mouse' })
    expect(candles.crosshair).toBeNull()
    act(() => candles.hover(day(6) / 1000))
    expect(values(orders)).toEqual(['106'])
    act(() => candles.hover())
    await waitFor(() => expect(orders.querySelector('circle')).toBeNull())
  })
})
