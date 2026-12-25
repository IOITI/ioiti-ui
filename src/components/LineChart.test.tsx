import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import type { LineChartProps } from './LineChart.js'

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

describe('a LineChart given new data', () => {
  const line = (container: HTMLElement) => container.querySelector('svg path[stroke]') as SVGPathElement
  const balance = (from: number, count: number, more = 0) =>
    Array.from({ length: count }, (_, index) => ({ t: START + (from + index) * DAY, a: 1000 + ((from + index) % 4) * 25 + (from + index) * more }))
  const chart = (data: ReturnType<typeof balance>, props: Partial<LineChartProps> = {}) => (
    <LineChart aria-label="Balance" data={data} series={[{ key: 'a', label: 'Balance' }]} {...props} />
  )
  /** The line as a chart drawn with this data from the start has it. */
  const drawn = (data: ReturnType<typeof balance>, props: Partial<LineChartProps> = {}) => {
    const { container, unmount } = render(chart(data, { ...props, animated: false }))
    const d = line(container).getAttribute('d')
    unmount()
    return d
  }
  const settled = async (container: HTMLElement, data: ReturnType<typeof balance>) => {
    // Drawn before it is waited for: a chart drawn as `waitFor` looks would have it look again, for ever.
    const end = drawn(data)
    await waitFor(() => expect(line(container).getAttribute('d')).toBe(end))
  }
  /** A path without its handles: the points it goes through, rounded, for a drawing on its way to be read. */
  const through = (path: SVGPathElement) =>
    (path.getAttribute('d')!.match(/[MC][^MC]*/g) ?? []).map((step) => step.slice(1).trim().split(/\s+/).slice(-2).map((each) => Math.round(Number(each))).join(','))

  it('starts where it was and glides to where it will be, its table and its tooltip new at once', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(chart(balance(0, 10)))
    const before = through(line(container))
    await user.tab()
    await user.keyboard('{End}')

    rerender(chart(balance(1, 10, 9)))
    // The points it had stand where they were; the one that came is out of the plot, which cuts the line.
    expect(through(line(container)).slice(0, 10)).toEqual(before)
    expect(line(container).closest('g[clip-path]')).toBeInTheDocument()
    expect(within(screen.getByRole('table', { name: 'Balance' })).getAllByRole('row')[10]).toHaveTextContent('11 Oct 20261,140')
    expect(document.querySelector('.glass-float')).toHaveTextContent('1,140')

    await settled(container, balance(1, 10, 9))
    expect(line(container).closest('g[clip-path]')).not.toBeInTheDocument()
  })

  it('renders nothing at each frame of it', async () => {
    const formatValue = vi.fn(String)
    const { container, rerender } = render(chart(balance(0, 10), { formatValue }))
    rerender(chart(balance(1, 10), { formatValue }))
    const said = formatValue.mock.calls.length
    const start = line(container).getAttribute('d')
    await waitFor(() => expect(line(container).getAttribute('d')).not.toBe(start))
    await settled(container, balance(1, 10))
    expect(formatValue).toHaveBeenCalledTimes(said)
  })

  it('goes on from where it is when newer data comes meanwhile', async () => {
    const { container, rerender } = render(chart(balance(0, 10)))
    const start = line(container).getAttribute('d')
    rerender(chart(balance(1, 10)))
    await waitFor(() => expect(line(container).getAttribute('d')).not.toBe(start))
    const now = through(line(container))
    rerender(chart(balance(2, 10)))
    // What was drawn is drawn still: but for a point already out of the plot, none has moved.
    expect(through(line(container)).filter((point) => now.includes(point)).length).toBeGreaterThanOrEqual(10)
    await settled(container, balance(2, 10))
  })

  it('fades out the ticks its scale no longer has, and glides those it keeps', async () => {
    const exact = { formatTick: String }
    const { container, rerender } = render(chart(balance(0, 10), exact))
    const written = () => [...container.querySelectorAll('svg text[text-anchor="end"]')].map((each) => each.textContent!)
    const level = (text: string) => [...container.querySelectorAll('svg text')].find((each) => each.textContent === text)?.getAttribute('y')
    expect(written()).toEqual(['1000', '1020', '1040', '1060', '1080'])
    const top = level('1080')

    rerender(chart([...balance(0, 9), { t: START + 9 * DAY, a: 1150 }], exact))
    // Those of both scales, those that go still where they were.
    expect(new Set(written())).toEqual(new Set(['1000', '1020', '1040', '1060', '1080', '1050', '1100', '1150']))
    expect(level('1080')).toBe(top)
    await waitFor(() => expect(written()).toEqual(['1000', '1050', '1100', '1150']))
  })

  it('is drawn at once where it is another chart, where motion is reduced, or not animated', () => {
    for (const [props, data, wrap] of [
      [{}, balance(9, 10), 'user'],
      [{}, balance(1, 10), 'always'],
      [{ animated: false }, balance(1, 10), 'user'],
    ] as const) {
      const drawnIn = (rows: ReturnType<typeof balance>) => <IoitiProvider reducedMotion={wrap}>{chart(rows, props)}</IoitiProvider>
      const { container, rerender, unmount } = render(drawnIn(balance(0, 10)))
      rerender(drawnIn(data))
      expect(line(container).getAttribute('d')).toBe(drawn(data))
      unmount()
    }
  })

  it('stands still while the page only draws it again', async () => {
    const { container, rerender } = render(chart(balance(0, 10)))
    const written: string[] = []
    const watch = new MutationObserver((changes) => written.push(...changes.map((change) => change.attributeName!)))
    watch.observe(container.querySelector('svg')!, { attributes: true, subtree: true, attributeFilter: ['d', 'x1', 'y1', 'clip-path'] })
    rerender(chart(balance(0, 10)))
    await new Promise((resolve) => setTimeout(resolve, 60))
    watch.disconnect()
    expect(written).toEqual([])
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

  it('glides its bands together, each on the very edge of the one under it all the way', async () => {
    const visits = (from: number) =>
      Array.from({ length: 10 }, (_, index) => ({ t: START + (from + index) * DAY, search: 100 + ((from + index) % 3) * 30, mail: 80, ads: 60 + ((from + index) % 4) * 20 }))
    const { container, rerender } = render(<LineChart data={visits(0)} series={CHANNELS} stacked />)
    const shapes = () => [...container.querySelectorAll('svg path[fill-opacity]')].map((path) => path.getAttribute('d')!)
    const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    const before = shapes()
    rerender(<LineChart data={visits(1)} series={CHANNELS} stacked />)
    await waitFor(() => expect(shapes()[1]).not.toBe(before[1]))
    const [first, second] = shapes()
    const edge = numbers(first.slice(0, first.indexOf('L')))
    const back = numbers(second.slice(second.indexOf('L')))
    const points = (all: number[]) => all.flatMap((_, index) => (index % 2 ? [] : [`${all[index]} ${all[index + 1]}`]))
    expect(points(back).reverse()).toEqual(points(edge))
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

