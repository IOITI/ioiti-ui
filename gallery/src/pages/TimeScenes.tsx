// What the Motion page plays of the things that take time: the figures of a tab come back to, a mark sent to what is chosen,
// an hour that passes, a day read in its chart and in its rows, or played again, two weeks moved along, a panel opened large.
import {
  ALL_TIME,
  Button,
  ChartGroup,
  Columns,
  DateRangeFilter,
  ExportButton,
  KpiGrid,
  KpiTile,
  LineChart,
  LogViewer,
  Matrix,
  Panel,
  Playback,
  QueryState,
  StatusHistory,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  useFormat,
  usePlayedMoment,
} from 'ioiti-ui'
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

/** An hour of a day of a shop, made up. */
const hourOf = (hours: number) => Date.UTC(2026, 9, 12) + hours * HOUR
/** What happened in it, and until when. */
const HAPPENED = [
  { what: 'The shop opens', from: hourOf(8), to: hourOf(8) },
  { what: 'A sale', from: hourOf(9.5), to: hourOf(12) },
  { what: 'The payments wait', from: hourOf(11.25), to: hourOf(12.75) },
  { what: 'A newsletter is sent', from: hourOf(14), to: hourOf(14) },
  { what: 'The shop closes', from: hourOf(19), to: hourOf(19) },
]
/** How far *t* is into what lasts from *from* to *to*: nothing outside of it, the whole of it in its middle. */
const within = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / HOUR, (to - t) / HOUR + 0.4))
const VISITS = Array.from({ length: 45 }, (_, index) => {
  const t = hourOf(8 + index / 4)
  const [sale, letter] = [within(t, hourOf(9.5), hourOf(12)), within(t, hourOf(14), hourOf(16))]
  return { t, visits: Math.round(60 + Math.sin((index / 44) * Math.PI) * 90 + sale * 130 + letter * 90 + Math.sin(index * 2.1) * 8) }
})

/** The visits by the moment the day is played to: the only part drawn again as it goes by. */
function VisitsSoFar() {
  const moment = usePlayedMoment()
  const { formatNumber } = useFormat()
  const visits = VISITS.filter(({ t }) => moment === null || t < moment).reduce((sum, { visits }) => sum + visits, 0)
  return <KpiTile label="Visits" value={formatNumber(visits)} hint={moment === null ? 'all day' : 'so far that day'} />
}

/** A day in its chart, and what happened in it under the chart. */
export function DayScene() {
  const { formatTime } = useFormat()
  const time = (t: number) => formatTime(new Date(t).toISOString(), 'UTC').replace(/:00$/, '')
  return (
    <ChartGroup className="grid gap-5">
      <Playback from={hourOf(8)} to={hourOf(19)} />
      <VisitsSoFar />
      <LineChart aria-label="Visits, a quarter of an hour each" height={170} data={VISITS} series={[{ key: 'visits', label: 'Visits' }]} area zero timeZone="UTC" />
      <Table aria-label="What happened that day">
        <TableHead>
          <TableRow>
            <TableHeaderCell>What happened</TableHeaderCell>
            <TableHeaderCell numeric>From</TableHeaderCell>
            <TableHeaderCell numeric>To</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {HAPPENED.map(({ what, from, to }) => (
            <TableRow key={what} moment={{ from, to }}>
              <TableCell>{what}</TableCell>
              <TableCell numeric>{time(from)}</TableCell>
              <TableCell numeric>{to === from ? '' : time(to)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartGroup>
  )
}

/** Two weeks of a shop, an hour each, a night of maintenance among them. Not a quarter of one: each moment is a row of each chart's table, and this page holds these charts twice. */
const FORTNIGHT = Array.from({ length: 336 }, (_, index) => {
  const time = index % 24
  const busy = Math.max(0, Math.sin(((time - 7) / 16) * Math.PI)) * (Math.floor(index / 24) % 7 > 4 ? 1.5 : 1)
  const down = index > 213 && index < 216
  return {
    t: Date.UTC(2026, 9, 5) + index * HOUR,
    visits: down ? null : Math.round(30 + busy * 420 + Math.sin(index * 1.7) * 14 * (0.4 + busy)),
    delay: down ? null : Math.round(40 + busy * 55 + Math.sin(index * 2.1) * 4),
  }
})

/** Two weeks read a day or two at a time: the window of the strip leads both charts. */
export function AlongScene() {
  return (
    <ChartGroup defaultSpan={{ from: FORTNIGHT[72].t, to: FORTNIGHT[132].t }} className="grid gap-4">
      <LineChart aria-label="Visits" height={150} data={FORTNIGHT} series={[{ key: 'visits', label: 'Visits' }]} area zero />
      <LineChart aria-label="Delay of an answer" height={130} data={FORTNIGHT} series={[{ key: 'delay', label: 'Delay' }]} formatValue={(value) => `${Math.round(value)} ms`} overview />
    </ChartGroup>
  )
}

/** What a server said of a day, made up: 600 lines, one a minute. */
const SAID = Array.from({ length: 600 }, (_, index) => {
  const time = `${String(9 + Math.floor(index / 60)).padStart(2, '0')}:${String(index % 60).padStart(2, '0')}`
  if (index % 97 === 60) return `${time} WARN  the stock was slow to answer: ${900 + (index % 7) * 130} ms`
  if (index % 211 === 180) return `${time} ERROR a payment was refused: the card has expired`
  return `${time} INFO  ${12 + ((index * 7) % 23)} orders taken in ${40 + ((index * 13) % 37)} ms`
})

/** Two panels to look into: the charts with their stretch, a log. */
export function LargeScene() {
  return (
    <Columns>
      <Panel title="Two weeks of a shop" expandable>
        <AlongScene />
      </Panel>
      <Panel title="What its server said" expandable>
        <LogViewer label="Server" lines={SAID} height={286} downloadName="server.log" />
      </Panel>
    </Columns>
  )
}
