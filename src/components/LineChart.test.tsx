import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'

const DAY = 86_400_000
const START = Date.UTC(2026, 9, 1)

const RUNS = Array.from({ length: 10 }, (_, index) => ({
  t: START + index * DAY,
  a: 1000 + index * 12,
  b: index === 4 ? null : 1000 + index * 7,
}))

const SERIES = [
  { key: 'a', label: 'Run 41' },
  { key: 'b', label: 'Run 42' },
]

const strokes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('svg path[stroke]')).map((path) => path.getAttribute('stroke'))

describe('LineChart', () => {
  it('gives screen readers every point as a table, a gap as a dash', () => {
    render(<LineChart aria-label="Balance of two runs" data={RUNS} series={SERIES} animated={false} />)
    const table = screen.getByRole('table', { name: 'Balance of two runs' })
    expect(within(table).getAllByRole('row')).toHaveLength(RUNS.length + 1)
    expect(within(table).getByRole('row', { name: '05 Oct 2026 1,048 —' })).toBeInTheDocument()
  })

  it('compares series in the compare colours, a gap splitting a line in two', () => {
    const { container } = render(<LineChart data={RUNS} series={SERIES} animated={false} />)
    expect(strokes(container)).toEqual(['var(--chart-compare-1)', 'var(--chart-compare-2)', 'var(--chart-compare-2)'])
  })

  it('draws one series in the series colour, an area under it, and its limits in their tone', () => {
    const { container } = render(
      <LineChart
        data={RUNS}
        series={[{ key: 'a', label: 'Balance' }]}
        area
        references={[{ value: 1100, label: 'Limit', tone: 'danger' }]}
        animated={false}
      />,
    )
    expect(strokes(container)).toContain('var(--chart-series)')
    expect(container.querySelector('path[fill^="url("]')).toBeInTheDocument()
    expect(container.querySelector('line[stroke="var(--chart-negative)"]')).toBeInTheDocument()
    expect(container).toHaveTextContent('Limit')
  })

  it('reads its points with the keyboard', async () => {
    const user = userEvent.setup()
    render(<LineChart aria-label="Balance" data={RUNS} series={SERIES} animated={false} />)

    await user.tab()
    expect(screen.getByRole('img', { name: 'Balance' })).toHaveFocus()
    await user.keyboard('{End}')
    const tooltip = document.querySelector('.glass-float') as HTMLElement
    expect(tooltip).toHaveTextContent('10 Oct 2026')
    expect(tooltip).toHaveTextContent('1,108')
    await user.keyboard('{Home}')
    expect(tooltip).toHaveTextContent('01 Oct 2026')
  })

  it('hides a series from its legend, never the last', async () => {
    const user = userEvent.setup()
    const { container } = render(<LineChart data={RUNS} series={SERIES} animated={false} />)

    await user.click(screen.getByRole('button', { name: 'Run 42' }))
    expect(strokes(container)).toEqual(['var(--chart-compare-1)'])
    await user.click(screen.getByRole('button', { name: 'Run 41' }))
    expect(screen.getByRole('button', { name: 'Run 41' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('draws a line through a missing value when told to, and says more of a moment', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <LineChart
        aria-label="Runs"
        data={RUNS}
        series={SERIES}
        connectGaps
        details={(point) => [{ label: 'Trades', value: String((point.t as number) % 7) }]}
        animated={false}
      />,
    )
    // One line each: the gap of run 42 passed over.
    expect(strokes(container)).toEqual(['var(--chart-compare-1)', 'var(--chart-compare-2)'])
    const table = screen.getByRole('table', { name: 'Runs' })
    expect(within(table).getByRole('columnheader', { name: 'Details' })).toBeInTheDocument()

    await user.tab()
    await user.keyboard('{Home}')
    const tooltip = document.querySelector('.glass-float') as HTMLElement
    expect(tooltip).toHaveTextContent('Trades')
  })
})

const VISITS = Array.from({ length: 10 }, (_, index) => ({
  t: START + index * DAY,
  search: 100,
  mail: index === 4 ? null : 100,
  ads: 100,
}))

const CHANNELS = [
  { key: 'search', label: 'Search' },
  { key: 'mail', label: 'Mail' },
  { key: 'ads', label: 'Ads' },
]

/** The bands of a stack, in the order drawn: the first series' at the bottom. */
const bands = (container: HTMLElement) => Array.from(container.querySelectorAll('svg path[fill-opacity]')).map((path) => path.getAttribute('fill'))

/** The value axis' ticks, as written. */
const ticks = (container: HTMLElement) => Array.from(container.querySelectorAll('svg text[text-anchor="end"]')).map((text) => text.textContent)

describe('a stacked LineChart', () => {
  it('draws each series as a band on the one under it, from zero, the first at the bottom', () => {
    const { container } = render(<LineChart data={VISITS} series={CHANNELS} stacked connectGaps animated={false} />)
    expect(screen.getByRole('img', { name: 'Stacked area chart of Search, Mail, Ads' })).toBeInTheDocument()
    expect(bands(container)).toEqual(['var(--chart-compare-1)', 'var(--chart-compare-2)', 'var(--chart-compare-3)'])
    // Its edges in full, over the bands; the axis reaches the total and starts at zero.
    expect(strokes(container)).toEqual(['var(--chart-compare-1)', 'var(--chart-compare-2)', 'var(--chart-compare-3)'])
    expect(ticks(container)[0]).toBe('0')
    expect(ticks(container)).toContain('300')
  })

  it('splits the whole stack where a value is missing, its total unknown there; joins it when told', () => {
    const { container, rerender } = render(<LineChart data={VISITS} series={CHANNELS} stacked animated={false} />)
    expect(bands(container)).toHaveLength(6)
    rerender(<LineChart data={VISITS} series={CHANNELS} stacked connectGaps animated={false} />)
    expect(bands(container)).toHaveLength(3)
  })

  it('draws each band back along the very edge of the one under it', () => {
    const { container } = render(<LineChart data={VISITS} series={CHANNELS} stacked connectGaps animated={false} />)
    const [first, second] = Array.from(container.querySelectorAll('svg path[fill-opacity]')).map((path) => path.getAttribute('d') ?? '')
    const firstEdge = first.slice(0, first.indexOf('L'))
    // The second band's way back ends where the first band's edge starts, through the same points.
    const backPoints = (second.slice(second.indexOf('L')).match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    const edgePoints = (firstEdge.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    expect(backPoints.slice(-2)).toEqual(edgePoints.slice(0, 2))
    expect(backPoints.slice(0, 2)).toEqual(edgePoints.slice(-2))
  })

  it('lists its series in the tooltip as they are drawn, the top one first, then the total', async () => {
    const user = userEvent.setup()
    render(<LineChart aria-label="Visits" data={VISITS} series={CHANNELS} stacked animated={false} />)
    await user.tab()
    await user.keyboard('{End}')
    const tooltip = document.querySelector('.glass-float') as HTMLElement
    // The tooltip is for the eye (the table says it all to a screen reader): read as it is drawn.
    const rows = () => Array.from(tooltip.querySelectorAll('li')).map((item) => item.textContent)
    expect(rows()).toEqual(['Ads100', 'Mail100', 'Search100', 'Total300'])
    await user.keyboard('{Home}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')
    expect(rows()).toEqual(['Ads100', 'Mail—', 'Search100', 'Total—'])
  })

  it('gives its table a column of the totals', () => {
    render(<LineChart aria-label="Visits" data={VISITS} series={CHANNELS} stacked animated={false} />)
    const table = screen.getByRole('table', { name: 'Visits' })
    expect(within(table).getByRole('columnheader', { name: 'Total' })).toBeInTheDocument()
    expect(within(table).getByRole('row', { name: '01 Oct 2026 100 100 100 300' })).toBeInTheDocument()
    expect(within(table).getByRole('row', { name: '05 Oct 2026 100 — 100 —' })).toBeInTheDocument()
  })

  it('stacks again what its legend leaves shown, each a square of its band', async () => {
    const user = userEvent.setup()
    const { container } = render(<LineChart data={VISITS} series={CHANNELS} stacked connectGaps animated={false} />)
    await user.click(screen.getByRole('button', { name: 'Mail' }))
    expect(bands(container)).toEqual(['var(--chart-compare-1)', 'var(--chart-compare-3)'])
    expect(ticks(container)).not.toContain('300')
  })

  it('says a dashed series of a stack is drawn as the others, once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<LineChart data={VISITS} series={[...CHANNELS.slice(0, 2), { key: 'ads', label: 'Ads', dashed: true }]} stacked animated={false} />)
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0][0]).toMatch(/stacked LineChart has a series drawn dashed/)
    warn.mockRestore()
  })

  it('is named in French', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <LineChart data={VISITS} series={CHANNELS} stacked animated={false} />
      </IoitiProvider>,
    )
    expect(screen.getByRole('img', { name: 'Graphique en aires empilées\u00a0: Search, Mail et Ads' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Total' })).toBeInTheDocument()
  })
})

