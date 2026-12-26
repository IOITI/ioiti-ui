// What the Motion page plays of the things that take time: the figures of a tab come back to, a mark sent to what is chosen,
// an hour that passes.
import { ALL_TIME, Button, DateRangeFilter, ExportButton, KpiGrid, KpiTile, Matrix, QueryState, StatusHistory, useFormat } from 'ioiti-ui'
import type { DateRange, HealthStatus, MatrixCellRef, QueryLike } from 'ioiti-ui'
import { useState } from 'react'

import { Scene } from './MotionScenes'

const HOUR = 3_600_000

/**
 * The tab hidden an hour ago, and shown again now: what a browser tells the page, told by hand. The clock is set back for
 * the time of the telling alone.
 */
function comeBack() {
  const now = Date.now
  const tell = (state: string) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
    document.dispatchEvent(new Event('visibilitychange'))
  }
  Date.now = () => now() - HOUR
  try {
    tell('hidden')
  } finally {
    Date.now = now
  }
  tell('visible')
  Reflect.deleteProperty(document, 'visibilityState')
}

/** The figures of a shop after so many absences. */
const figuresAt = (step: number) => ({
  revenue: 18_240.5 + [0, 310.2, 1_046.7, 982.4][step % 4] + Math.floor(step / 4) * 1_400,
  change: [6.5, 7.1, 8.8, 8.2][step % 4],
  orders: 214 + [0, 9, 31, 31][step % 4] + Math.floor(step / 4) * 40,
  refunds: [2.4, 2.1, 2.9, 2.6][step % 4],
})

/** A tab come back to, whose server answers a moment later. */
export function OnceBackScene() {
  const { formatMoney, formatNumber, formatPercent } = useFormat()
  const [{ step, at }, setAnswer] = useState(() => ({ step: 0, at: Date.now() }))
  const query: QueryLike<ReturnType<typeof figuresAt>> = { isPending: false, error: null, data: figuresAt(step), dataUpdatedAt: at }
  return (
    <Scene
      controls={
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            comeBack()
            window.setTimeout(() => setAnswer((before) => ({ step: before.step + 1, at: Date.now() })), 300)
          }}
        >
          Come back an hour later
        </Button>
      }
    >
      <QueryState query={query} every={60_000}>
        {(day) => (
          <KpiGrid columns={3}>
            <KpiTile label="Revenue" value={formatMoney(day.revenue)} change={day.change} hint="on yesterday" />
            <KpiTile label="Orders" value={formatNumber(day.orders)} />
            <KpiTile label="Refunded" value={formatPercent(day.refunds, false, 1)} change={0.3} goodWhen="down" />
          </KpiGrid>
        )}
      </QueryState>
    </Scene>
  )
}

const DISCOUNTS = [5, 10, 15].map((percent) => ({ id: String(percent), label: `${percent}% off` }))
const DELIVERIES = [1, 2, 3, 5].map((days) => ({ id: String(days), label: days === 1 ? '1 day' : `${days} days` }))
/** What a discount and a delivery time change to the orders, in percent, by the range of days: made up. */
const effectOf = (discount: string, days: string, range: DateRange) => {
  const long = range.from && range.to ? Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000) : 120
  return Math.round((Math.sin(Number(discount) * 0.4 + long * 0.07) * 9 - Number(days) * 1.6 + 6) * 10) / 10
}
/** The cell of the largest effect. */
const bestOf = (range: DateRange) =>
  DISCOUNTS.flatMap((row) => DELIVERIES.map((column) => ({ row: row.id, column: column.id, label: 'Best', effect: effectOf(row.id, column.id, range) }))).reduce((best, cell) =>
    cell.effect > best.effect ? cell : best,
  )

/** The state of each hour, round and round: made up. */
const HOURS: HealthStatus[] = ['ok', 'ok', 'ok', 'warning', 'ok', 'ok', 'ok', 'down', 'down', 'ok', 'ok', 'ok', 'ok', 'ok', 'warning', 'ok', 'ok']

/** The marks of what is chosen, sent to their new place; an hour that passes; an export that says it is done. */
export function SentMarksScene() {
  const { formatPercent } = useFormat()
  const [range, setRange] = useState<DateRange>(ALL_TIME)
  const [cell, setCell] = useState<MatrixCellRef>({ row: '5', column: '1' })
  const [hour, setHour] = useState(0)
  const slots = Array.from({ length: 24 }, (_, index) => ({
    status: HOURS[(hour + index) % HOURS.length],
    at: `${String((hour + index) % 24).padStart(2, '0')}:00`,
  }))
  return (
    <Scene
      controls={
        <Button size="sm" variant="outline" onClick={() => setHour((now) => now + 1)}>
          An hour passes
        </Button>
      }
    >
      <StatusHistory label="The shop, the last 24 hours" slots={slots} scale={['24 h ago', 'Now']} />
      <DateRangeFilter value={range} onChange={setRange} />
      <Matrix
        aria-label="Change in orders by discount and delivery time"
        rows={DISCOUNTS}
        columns={DELIVERIES}
        value={(discount, days) => effectOf(discount, days, range)}
        format={(effect) => formatPercent(effect, true, 1)}
        corner="Discount ↓ · Delivery →"
        marked={bestOf(range)}
        selected={cell}
        onCellPress={(row, column) => setCell({ row, column })}
      />
      <ExportButton
        name="effects"
        rows={DISCOUNTS}
        columns={[{ header: 'Discount', value: (row) => row.label }, ...DELIVERIES.map((days) => ({ header: days.label, value: (row: { id: string }) => effectOf(row.id, days.id, range) }))]}
      />
    </Scene>
  )
}
