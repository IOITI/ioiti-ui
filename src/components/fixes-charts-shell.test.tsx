import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShell } from '../shell/AppShell.js'
import { AuthLayout } from '../shell/AuthLayout.js'
import { MENU } from '../test/menu.js'
import { FanChart } from './FanChart.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import { PageHeader } from './Panel.js'
import { Sparkline } from './Sparkline.js'
import { BarChart } from './ui/bar-chart.js'
import { DependencyTrace } from './ui/dependency-trace.js'
import { DonutChart } from './ui/donut-chart.js'
import { FunnelChart } from './ui/funnel-chart.js'
import { LiveLineChart } from './ui/live-line-chart.js'

describe('a chart in a box narrower than it', () => {
  it('is a sparkline that shrinks with its box, its height with it, never past it', () => {
    render(
      <>
        <Sparkline values={[1, 3, 2, 5]} label="Orders" />
        <Sparkline values={[1, -3, 2, 5]} variant="bars" label="Result" />
      </>,
    )
    for (const chart of screen.getAllByRole('img')) expect(chart).toHaveClass('block', 'h-auto', 'max-w-full')
  })

  it('is a trace never wider than its canvas, its words never larger than drawn', () => {
    const { container } = render(
      <DependencyTrace nodes={[{ id: 'a', label: 'Web', x: 50, y: 50 }]} connections={[]} width={300} height={100} label="Services" />,
    )
    const svg = container.querySelector('svg')!
    expect(svg).toHaveStyle({ maxWidth: '300px' })
  })
})

/** Each chart that says "No data" while it has none, with as many points as asked for. */
const CHARTS: [string, (points: number) => ReactElement][] = [
  [
    'LineChart',
    (n) => (
      <LineChart
        aria-label="Chart"
        data={Array.from({ length: n }, (_, index) => ({ t: Date.UTC(2026, 9, 1 + index), a: index }))}
        series={[{ key: 'a', label: 'A' }]}
        animated={false}
      />
    ),
  ],
  [
    'FanChart',
    (n) => (
      <FanChart
        aria-label="Chart"
        data={Array.from({ length: n }, (_, index) => ({ x: index, low: index - 1, high: index + 1, a: index }))}
        bands={[{ lower: 'low', upper: 'high', label: 'Expected' }]}
        lines={[{ key: 'a', label: 'A' }]}
        animated={false}
      />
    ),
  ],
  [
    'BarChart',
    (n) => (
      <BarChart
        aria-label="Chart"
        data={Array.from({ length: n }, (_, index) => ({ label: `Day ${index + 1}`, a: index + 1 }))}
        series={[{ key: 'a', label: 'A' }]}
        animated={false}
      />
    ),
  ],
  [
    'FunnelChart',
    (n) => <FunnelChart aria-label="Chart" stages={Array.from({ length: n }, (_, index) => ({ label: `Step ${index + 1}`, value: 9 - index }))} animated={false} />,
  ],
]

describe('a chart drawn before its data came', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each(CHARTS)('is as wide as its box once they do: %s', (_, chart) => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
    const { rerender } = render(chart(0))
    expect(screen.getByText('No data')).toBeInTheDocument()
    rerender(chart(4))
    expect(screen.getByRole('img', { name: 'Chart' })).toHaveAttribute('width', '300')
  })

  it('puts the legend of a donut under it, where there is no room beside it', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
    const { container, rerender } = render(<DonutChart data={[]} animated={false} />)
    rerender(<DonutChart data={[{ label: 'A', value: 3 }, { label: 'B', value: 2 }]} animated={false} />)
    expect(container.firstElementChild).toHaveClass('flex-col')
  })
})

describe('a chart whose point read is gone', () => {
  it.each(CHARTS)('says nothing of it, and is read again from its end: %s', async (_, chart) => {
    const user = userEvent.setup()
    const { rerender } = render(chart(6))
    const tooltip = () => document.querySelector('.glass-float') as HTMLElement
    screen.getByRole('img', { name: 'Chart' }).focus()
    // From nothing read, this key goes to the last point.
    await user.keyboard('{ArrowLeft}{ArrowUp}')
    const last = tooltip().textContent
    expect(last).not.toBe('')

    rerender(chart(3))
    await waitFor(() => expect(tooltip()).toBeEmptyDOMElement())
    await user.keyboard('{ArrowLeft}{ArrowUp}')
    expect(tooltip().textContent).not.toBe('')
    expect(tooltip().textContent).not.toBe(last)
  })
})

describe('a live chart with a scale of its own', () => {
  it('says its scale before its first readings', async () => {
    const { container } = render(<LiveLineChart domain={[0, 100]} />)
    await waitFor(() => {
      const ticks = [...container.querySelectorAll('text')].map((text) => text.textContent).filter(Boolean)
      expect(ticks).toEqual(expect.arrayContaining(['100', '50', '0']))
    })
  })
})

describe('a sign-in page drawn in a box', () => {
  it('fills its box, not the window', () => {
    render(
      <AuthLayout title="My App" className="min-h-full" themeToggle={false}>
        <p>Form</p>
      </AuthLayout>,
    )
    const page = screen.getByRole('main')
    expect(page).toHaveClass('min-h-full')
    expect(page).not.toHaveClass('min-h-dvh')
  })
})

describe('a shell drawn in a page', () => {
  it('leaves the tab to the page around it, which names it', async () => {
    document.title = 'Before'
    render(
      <IoitiProvider appName="My App">
        <AppShell menu={MENU} pathname="/orders" shortcutsDialog={false}>
          <PageHeader title="The gallery's page" />
          <AppShell menu={MENU} pathname="/customers" className="h-full" shortcutsDialog={false}>
            <PageHeader title="A page of the demo" />
          </AppShell>
        </AppShell>
      </IoitiProvider>,
    )
    await waitFor(() => expect(document.title).toBe("The gallery's page · My App"))
  })
})
