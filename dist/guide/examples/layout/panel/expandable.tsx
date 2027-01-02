import { LineChart, Panel } from 'ioiti-ui'

const DAY = 86_400_000
const START = Date.UTC(2026, 6, 1)

/** Three months of a shop’s orders, made up: quiet on Sundays, busier as the summer ends. */
const DAYS = Array.from({ length: 92 }, (_, day) => ({
  t: START + day * DAY,
  orders: Math.round(120 + day * 0.9 + Math.sin(day / 9) * 18 + [0, 8, 14, 22, 46, 38, -34][(day + 2) % 7]),
}))

export default function PanelExpandable() {
  return (
    <Panel title="Orders a day" description="Three months, July to September." expandable>
      <LineChart
        aria-label="Orders a day"
        height={200}
        data={DAYS}
        series={[{ key: 'orders', label: 'Orders' }]}
        area
        zero
        timeZone="UTC"
        overview
        defaultSpan={{ from: START + 40 * DAY, to: START + 70 * DAY }}
      />
    </Panel>
  )
}
