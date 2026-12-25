// What the Motion page plays of what stays and moves to its new place, what opens from where it is, and what answers under
// the hand: a motion each, at the press of a button.
import {
  Badge,
  BarChart,
  Button,
  KpiTile,
  LineChart,
  RequestStatus,
  Sparkline,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TextLink,
  useFormat,
} from 'ioiti-ui'
import type { BadgeTone, HealthStatus, RequestLifecycleStatus } from 'ioiti-ui'
import { useEffect, useState } from 'react'

import { useGalleryMotion } from '../motion-context'
import { Scene } from './MotionScenes'

const HOUR = 3_600_000
const FIRST = Date.UTC(2026, 11, 24, 6)

/** What a shop took in an hour: more at noon and in the evening, much more in a busy one. */
const hourOf = (index: number, busy = false) => {
  const orders = Math.round(24 + 12 * Math.sin(index / 1.9) + 7 * Math.sin(index * 2.3)) * (busy ? 3 : 1)
  return { t: FIRST + index * HOUR, orders, revenue: orders * (46 + ((index * 7) % 13)) }
}

const HOURS = Array.from({ length: 12 }, (_, index) => hourOf(index))

/** Charts whose window moves on by an hour, their scale with it where the hour is a busy one. */
export function ChartsScene() {
  const { formatMoney } = useFormat()
  const [{ hours }, setDay] = useState({ hours: HOURS, passed: HOURS.length })
  const pass = (busy: boolean) => setDay((day) => ({ hours: [...day.hours.slice(1), hourOf(day.passed, busy)], passed: day.passed + 1 }))
  const clock = (t: number) => `${String(new Date(t).getUTCHours()).padStart(2, '0')}:00`
  const last = hours[hours.length - 1]
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => pass(false)}>
            An hour passes
          </Button>
          <Button size="sm" variant="outline" onClick={() => pass(true)}>
            A busy hour
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_14rem]">
        <LineChart
          aria-label="Revenue by hour"
          data={hours.map(({ t, revenue }) => ({ t, revenue }))}
          series={[{ key: 'revenue', label: 'Revenue' }]}
          area
          timeZone="UTC"
          height={200}
          formatValue={(value) => formatMoney(value, 'EUR')}
        />
        <BarChart aria-label="Orders by hour" data={hours.map(({ t, orders }) => ({ label: clock(t), orders }))} series={[{ key: 'orders', label: 'Orders' }]} height={200} />
        <KpiTile
          animate
          label={`Revenue at ${clock(last.t)}`}
          value={formatMoney(last.revenue, 'EUR')}
          change={(last.revenue / hours[hours.length - 2].revenue - 1) * 100}
          hint="on the hour before"
        >
          <Sparkline values={hours.map((hour) => hour.revenue)} width={180} height={40} label="Revenue by hour" />
        </KpiTile>
      </div>
    </Scene>
  )
}

/** An order, the server that sends it and what was asked of it, each one step further on. */
const STEPS: { order: string; tone: BadgeTone; server: HealthStatus; request: RequestLifecycleStatus; title: string; description: string }[] = [
  { order: 'Placed', tone: 'neutral', server: 'ok', request: 'processing', title: 'Sending the refund', description: 'It leaves in a moment.' },
  { order: 'Being packed', tone: 'info', server: 'warning', request: 'verifying', title: 'Waiting for the bank', description: 'It has the refund, and answers within a minute.' },
  { order: 'Late', tone: 'warning', server: 'down', request: 'unknown', title: 'No news of the refund', description: 'The bank has not answered. It may have gone through.' },
  { order: 'Delivered', tone: 'success', server: 'ok', request: 'success', title: 'Refund sent', description: 'The customer has it within two days.' },
]

/** States that become the next one in their place, and one that comes into the top bar. */
export function StatesScene() {
  const [step, setStep] = useState(0)
  const { alarmed, setAlarmed } = useGalleryMotion()
  useEffect(() => () => setAlarmed(false), [setAlarmed])
  const { order, tone, server, request, title, description } = STEPS[step]
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setStep((step + 1) % STEPS.length)}>
            Next step
          </Button>
          <Button size="sm" variant="outline" onClick={() => setAlarmed(!alarmed)}>
            {alarmed ? 'All is well again' : 'Payments go down'}
          </Button>
        </>
      }
    >
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="font-mono text-muted-foreground">2026-0042</span>
        <Badge tone={tone} dot pulse={tone === 'info'} done={tone === 'success'}>
          {order}
        </Badge>
        <StatusBadge status={server} />
      </p>
      <RequestStatus status={request} title={title} description={description} subject="2026-0042, €84.00" />
    </Scene>
  )
}

/** Orders of the patterns' shop, named here as their pages name them. */
const LATEST = [
  { id: '2026-0164', customer: 'Acme' },
  { id: '2026-0163', customer: 'Globex' },
  { id: '2026-0162', customer: 'Initech' },
]

/** Rows that open their pages, in the gallery itself: the browser's Back comes back here. */
export function OpeningScene() {
  return (
    <Table density="compact" aria-label="The latest orders">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Order</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {LATEST.map(({ id, customer }) => (
          <TableRow key={id}>
            <TableCell>
              <TextLink variant="hover" href={`/patterns/list/${id}`}>
                {id}
              </TextLink>
            </TableCell>
            <TableCell>{customer}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
