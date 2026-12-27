import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FanChart } from './FanChart.js'
import { LineChart } from './LineChart.js'
import { ActivityHeatmap } from './ui/activity-heatmap.js'
import { BarChart } from './ui/bar-chart.js'
import { FunnelChart } from './ui/funnel-chart.js'
import { StatCard } from './ui/stat-card.js'

const DAYS = [120, 80, 45].map((sent, index) => ({ t: Date.UTC(2026, 9, 1 + index), x: index, label: `Day ${index + 1}`, sent }))
const CHARTS = {
  LineChart: <LineChart aria-label="Sent" data={DAYS} series={[{ key: 'sent', label: 'Sent' }]} animated={false} />,
  FanChart: <FanChart aria-label="Sent" data={DAYS.map(({ x, sent }) => ({ x, sent }))} lines={[{ key: 'sent', label: 'Sent' }]} bands={[]} animated={false} />,
  BarChart: <BarChart aria-label="Sent" data={DAYS} series={[{ key: 'sent', label: 'Sent' }]} animated={false} />,
  ActivityHeatmap: <ActivityHeatmap aria-label="Sent" data={DAYS.map(({ t, sent }) => ({ date: new Date(t).toISOString().slice(0, 10), value: sent }))} />,
  FunnelChart: <FunnelChart stages={DAYS.map(({ label, sent }) => ({ label, value: sent }))} />,
  StatCard: <StatCard label="Sent" value={120} trend={[120, 80, 45]} />,
}

/** Whether what is around the chart (a dialog, a panel made large) is left the key. */
const left = (target: Element, key: string) => fireEvent.keyDown(target, { key })

describe('Escape in a chart', () => {
  it.each(Object.entries(CHARTS))('%s gives up what is read first, and leaves the key to what is around it otherwise', (name, chart) => {
    const { container } = render(chart)
    const plot = container.querySelector('[tabindex="0"]')!

    expect(left(plot, 'Escape')).toBe(true)
    expect(left(plot, name === 'FunnelChart' ? 'ArrowDown' : 'ArrowLeft')).toBe(false)
    expect(left(plot, 'Escape')).toBe(false)
    expect(left(plot, 'Escape')).toBe(true)
    expect(screen.queryByText('NaN')).not.toBeInTheDocument()
  })
})
