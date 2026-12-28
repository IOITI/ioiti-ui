import { LineChart } from 'ioiti-ui'
import type { ChartSpan } from 'ioiti-ui'
import { useState } from 'react'

const DAY = 86_400_000
const START = Date.UTC(2026, 8, 1)

/** Ninety days of orders, made up: a week’s rhythm, and a sale in October. */
const ORDERS = Array.from({ length: 90 }, (_, index) => ({
  t: START + index * DAY,
  orders: Math.round(160 + index * 0.6 + Math.sin((index / 7) * Math.PI * 2) * 28 + (index > 40 && index < 47 ? 90 : 0)),
}))

export default function LineChartAStretch() {
  const [span, setSpan] = useState<ChartSpan | null>({ from: START + 34 * DAY, to: START + 52 * DAY })
  return (
    <LineChart
      aria-label="Orders a day"
      data={ORDERS}
      series={[{ key: 'orders', label: 'Orders' }]}
      area
      span={span}
      onSpanChange={setSpan}
    />
  )
}
