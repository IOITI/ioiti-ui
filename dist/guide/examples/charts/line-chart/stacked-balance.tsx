import { KpiTile, LineChart, SegmentedControl, param, useFormat } from 'ioiti-ui'
import type { LinePoint } from 'ioiti-ui'
import { useAddressParam } from 'ioiti-ui/react-router'

// A household's accounts, day by day, their total a balance: the period is kept in the address (?period=1y), the
// balance and its change over it above the chart, the moments that matter marked across it.
const DAY = 86_400_000
const END = Date.UTC(2026, 10, 30)
const PERIODS = [
  { value: '1m', label: '1 month', days: 30 },
  { value: '3m', label: '3 months', days: 91 },
  { value: '1y', label: '1 year', days: 365 },
] as const
const PERIOD = param.oneOf(['1m', '3m', '1y'], '3m')

const ACCOUNTS = Array.from({ length: 365 }, (_, index) => {
  const t = END - (364 - index) * DAY
  const day = new Date(t).getUTCDate()
  return {
    t,
    // Paid in on the first, spent through the month.
    current: Math.round(900 + 2_600 * ((31 - day) / 30)),
    // Put aside each month, and a bonus in June.
    savings: 8_000 + 250 * Math.floor(index / 30.4) + (index >= 196 ? 3_000 : 0),
    investments: Math.round(12_000 + 1_800 * Math.sin(index / 58) + index * 7),
  }
})
const MOMENTS = [
  { t: END - 168 * DAY, label: 'Bonus' },
  { t: END - 52 * DAY, label: 'Rebalanced' },
]
const total = (point: LinePoint) => ['current', 'savings', 'investments'].reduce((sum, key) => sum + Number(point[key]), 0)

export default function LineChartStackedBalance() {
  const [period, setPeriod] = useAddressParam('period', PERIOD)
  const { formatMoney, formatDay } = useFormat()
  const days = PERIODS.find((each) => each.value === period)?.days ?? 91
  const shown = ACCOUNTS.slice(-days)
  const first = total(shown[0])
  const last = total(shown[shown.length - 1])
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <KpiTile
          label="Balance"
          value={formatMoney(last, 'EUR')}
          change={((last - first) / first) * 100}
          hint={`Since ${formatDay(new Date(shown[0].t).toISOString().slice(0, 10), true)}`}
          className="min-w-56"
        />
        <SegmentedControl aria-label="Period" size="sm" options={[...PERIODS]} value={period} onChange={(value) => setPeriod(value)} />
      </div>
      <LineChart
        aria-label="Balance by account"
        data={shown}
        series={[
          { key: 'current', label: 'Current' },
          { key: 'savings', label: 'Savings' },
          { key: 'investments', label: 'Investments' },
        ]}
        stacked
        markers={MOMENTS.filter((moment) => moment.t >= shown[0].t)}
        formatValue={(value) => formatMoney(value, 'EUR')}
        details={(point, index) => {
          const before = index > 0 ? total(shown[index - 1]) : null
          return before === null ? [] : [{ label: 'That day', value: formatMoney(total(point) - before, 'EUR', true) }]
        }}
      />
    </div>
  )
}
