import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { IoitiProvider } from './IoitiProvider.js'
import { BarChart } from './ui/bar-chart.js'

const DAYS = [
  { label: 'Mon', profit: 120, fees: 12 },
  { label: 'Tue', profit: -80, fees: 9 },
  { label: 'Wed', profit: 45, fees: 11 },
]

const fills = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('svg path')).map((path) => path.getAttribute('fill'))

describe('BarChart', () => {
  it('gives screen readers its figures as a table, losses with their sign', () => {
    render(<BarChart aria-label="Profit by day" data={DAYS} series={[{ key: 'profit', label: 'Profit' }]} animated={false} />)

    const table = screen.getByRole('table', { name: 'Profit by day' })
    expect(within(table).getByRole('row', { name: 'Tue −80' })).toBeInTheDocument()
  })

  it('draws an axis below zero for losses', () => {
    const { container } = render(<BarChart data={DAYS} series={[{ key: 'profit', label: 'Profit' }]} animated={false} />)
    const ticks = Array.from(container.querySelectorAll('svg text')).map((text) => text.textContent)
    expect(ticks).toContain('0')
    expect(ticks.some((tick) => tick?.startsWith('−'))).toBe(true)
  })

  it('colours one series in the series colour, things compared in the compare colours', () => {
    const { container, rerender } = render(<BarChart data={DAYS} series={[{ key: 'profit', label: 'Profit' }]} animated={false} />)
    expect(new Set(fills(container))).toEqual(new Set(['var(--chart-series)']))

    rerender(
      <BarChart
        data={DAYS}
        series={[
          { key: 'profit', label: 'Profit' },
          { key: 'fees', label: 'Fees' },
        ]}
        animated={false}
      />,
    )
    expect(new Set(fills(container))).toEqual(new Set(['var(--chart-compare-1)', 'var(--chart-compare-2)']))
  })

  it('colours each bar by its sign, for gains and losses', () => {
    const { container } = render(<BarChart data={DAYS} series={[{ key: 'profit', label: 'Profit' }]} colorBy="sign" animated={false} />)
    expect(fills(container)).toEqual(['var(--chart-positive)', 'var(--chart-negative)', 'var(--chart-positive)'])
  })

  it('shows a category with the arrow keys, and hides a series from its legend, never the last', async () => {
    const user = userEvent.setup()
    render(
      <BarChart
        aria-label="Profit and fees"
        data={DAYS}
        series={[
          { key: 'profit', label: 'Profit' },
          { key: 'fees', label: 'Fees' },
        ]}
        animated={false}
      />,
    )

    await user.tab()
    expect(screen.getByRole('img', { name: 'Profit and fees' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(document.body).toHaveTextContent('Mon')

    const profit = screen.getByRole('button', { name: 'Profit' })
    const fees = screen.getByRole('button', { name: 'Fees' })
    await user.click(profit)
    expect(profit).toHaveAttribute('aria-pressed', 'false')
    await user.click(fees)
    expect(fees).toHaveAttribute('aria-pressed', 'true')
  })

  it('titles a category in its tooltip and its row, and says more of it', async () => {
    const user = userEvent.setup()
    render(
      <BarChart
        aria-label="Profit by day"
        data={DAYS}
        series={[{ key: 'profit', label: 'Profit' }]}
        formatTitle={(datum) => `${datum.label}day`}
        details={(datum) => [{ label: 'Fees', value: String(datum.fees) }]}
        animated={false}
      />,
    )

    const table = screen.getByRole('table', { name: 'Profit by day' })
    expect(within(table).getByRole('row', { name: 'Tueday −80 Fees 9' })).toBeInTheDocument()
    await user.tab()
    await user.keyboard('{Home}')
    const tooltip = document.querySelector('.glass-float') as HTMLElement
    expect(tooltip).toHaveTextContent('Monday')
    expect(tooltip).toHaveTextContent('Fees12')
  })

  it('names the categories asked for, and counts in whole numbers', () => {
    const counts = [
      { label: '09:00', runs: 1 },
      { label: '09:10', runs: 2 },
      { label: '09:20', runs: 0 },
    ]
    const { container } = render(
      <BarChart data={counts} series={[{ key: 'runs', label: 'Runs' }]} tickAt={(_, index) => index !== 1} integer animated={false} />,
    )
    const texts = Array.from(container.querySelectorAll('svg text')).map((text) => text.textContent)
    expect(texts).toContain('09:00')
    expect(texts).toContain('09:20')
    expect(texts).not.toContain('09:10')
    expect(texts.filter((text) => text?.includes('.'))).toEqual([])
  })

  it('sets one category apart: its bar in the series colour, a line through it named, the others grey', () => {
    const bins = [
      { label: '-2%', runs: 3 },
      { label: '0%', runs: 8 },
      { label: '2%', runs: 4 },
    ]
    const { container } = render(
      <BarChart data={bins} series={[{ key: 'runs', label: 'Runs' }]} marked={{ index: 2, label: 'This run' }} animated={false} />,
    )
    expect(fills(container)).toEqual(['var(--chart-muted)', 'var(--chart-muted)', 'var(--chart-series)'])
    expect(container.querySelector('line[stroke="var(--chart-series)"]')).toBeInTheDocument()
    expect(container).toHaveTextContent('This run')
  })

  it('draws no bar for a missing value, and says it with a dash', () => {
    const slots = [
      { label: '09:00', spread: 0.04 },
      { label: '09:30', spread: null },
    ]
    const { container } = render(
      <BarChart aria-label="Spread" data={slots} series={[{ key: 'spread', label: 'Spread' }]} animated={false} />,
    )
    const table = screen.getByRole('table', { name: 'Spread' })
    expect(within(table).getByRole('row', { name: '09:30 —' })).toBeInTheDocument()
    // The second bar has no height: its path is a point on the zero line.
    const paths = Array.from(container.querySelectorAll('svg path')).map((path) => path.getAttribute('d'))
    expect(paths[1]).not.toEqual(paths[0])
  })
})

describe('a BarChart given new data', () => {
  const SERIES = [{ key: 'runs', label: 'Runs' }]
  const days = (from: number, count = 5) => Array.from({ length: count }, (_, at) => ({ label: `${from + at} Oct`, runs: 10 * (from + at) }))
  const chart = (data: ReturnType<typeof days>) => <BarChart aria-label="Runs" data={data} series={SERIES} animated={false} />
  /** Where each bar begins, by the order they are drawn in. */
  const lefts = (container: HTMLElement) =>
    [...container.querySelectorAll('svg path')].map((path) => Number(/^M(-?[\d.]+)/.exec(path.getAttribute('d')!)![1]))
  const names = (container: HTMLElement) => [...container.querySelectorAll('svg text[text-anchor=middle]')].map((text) => text.textContent)

  it('pushes the others along as a day comes, the first one going', async () => {
    const { container, rerender } = render(chart(days(1)))
    const before = lefts(container)
    const step = before[1] - before[0]

    rerender(chart(days(2)))
    // Each where it was, the first on its way out, the new one out of the plot; the table is new at once.
    expect(lefts(container)).toEqual([...before, expect.closeTo(before[4] + step, 6)])
    expect(container.querySelector('g[clip-path]')).toBeInTheDocument()
    expect(within(screen.getByRole('table', { name: 'Runs' })).getAllByRole('row')).toHaveLength(6)

    await waitFor(() => expect(names(container)).toEqual(['2 Oct', '3 Oct', '4 Oct', '5 Oct', '6 Oct']))
    await waitFor(() => expect(container.querySelector('g[clip-path]')).not.toBeInTheDocument())
    expect(lefts(container)).toEqual(before)
  })

  it('has each bar follow its name when their order changes', async () => {
    const { container, rerender } = render(chart(days(1)))
    const [before, first] = [lefts(container), container.querySelector('svg path')]
    rerender(chart([...days(1)].reverse()))
    expect([...container.querySelectorAll('svg path')].at(-1)).toBe(first)
    expect(lefts(container)).toEqual([...before].reverse())
    await waitFor(() => expect(lefts(container)).toEqual(before))
  })

  it('is drawn at once as another chart, over the one that fades', async () => {
    const { container, rerender } = render(chart(days(1)))
    const before = lefts(container)
    rerender(chart(days(1).map((day) => ({ ...day, label: day.label.replace('Oct', 'Nov') }))))
    expect(container.querySelector('g[clip-path]')).not.toBeInTheDocument()
    expect(lefts(container).sort((a, b) => a - b)).toEqual(before.flatMap((left) => [left, left]))
    await waitFor(() => expect(lefts(container)).toEqual(before))
    expect(names(container)).toEqual(['1 Nov', '2 Nov', '3 Nov', '4 Nov', '5 Nov'])
  })

  it('is drawn at once where motion is reduced, and tells days of one name by their places', () => {
    const reduced = (data: ReturnType<typeof days>) => <IoitiProvider reducedMotion="always">{chart(data)}</IoitiProvider>
    const { container, rerender } = render(reduced(days(1)))
    const before = lefts(container)
    rerender(reduced(days(2)))
    expect(names(container)).toEqual(['2 Oct', '3 Oct', '4 Oct', '5 Oct', '6 Oct'])
    expect(lefts(container)).toEqual(before)

    const alike = render(chart(days(1).map((day) => ({ ...day, label: 'Mon' }))))
    expect(lefts(alike.container)).toEqual(before)
  })

  it('fades a day in as it comes, and grows them all from zero when it is first drawn', async () => {
    const animated = (data: ReturnType<typeof days>) => <BarChart data={data} series={SERIES} />
    const { container, rerender } = render(animated(days(1)))
    const bars = () => [...container.querySelectorAll<SVGPathElement>('svg path')]
    expect(bars().map((each) => each.style.transform)).toEqual(Array(5).fill('scaleY(0)'))
    expect(bars()[0].style.transformBox).toBe('view-box')
    await waitFor(() => expect(bars().map((each) => each.style.transform)).toEqual(Array(5).fill('none')), { timeout: 3000 })
    // Its entrance is over: what comes now comes with the window.
    await new Promise((resolve) => setTimeout(resolve, 400))
    rerender(animated(days(2)))
    expect(bars().at(-1)!.style.opacity).toBe('0')
    expect(bars().at(-1)!.style.transform).not.toContain('scaleY')
    await waitFor(() => expect(bars().map((each) => each.style.opacity)).toEqual(Array(5).fill('1')))
  })
})
