import { LineChart } from 'ioiti-ui'

// Where a shop's visits came from over a fortnight: each channel a band on the one under it, their total its top.
const DAY = 86_400_000
const START = Date.UTC(2026, 10, 2)
const wave = (index: number, size: number, phase: number) => Math.round(size * (1 + 0.18 * Math.sin(index / 1.7 + phase)))

const VISITS = Array.from({ length: 14 }, (_, index) => ({
  t: START + index * DAY,
  search: wave(index, 1_840, 0) + index * 22,
  direct: wave(index, 1_120, 1.2),
  // The newsletter goes out on Tuesdays.
  mail: index % 7 === 1 ? 1_460 : wave(index, 420, 2.1),
  social: wave(index, 380, 0.4) + index * 9,
}))

export default function LineChartStacked() {
  return (
    <LineChart
      aria-label="Visits by channel"
      data={VISITS}
      series={[
        { key: 'search', label: 'Search' },
        { key: 'direct', label: 'Direct' },
        { key: 'mail', label: 'Mail' },
        { key: 'social', label: 'Social' },
      ]}
      stacked
    />
  )
}
