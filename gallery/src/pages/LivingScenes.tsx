// What the Motion page plays of what stays and moves to its new place, what opens from where it is, and what answers under
// the hand: a motion each, at the press of a button.
import { BarChart, Button, KpiTile, LineChart, Sparkline, useFormat } from 'ioiti-ui'
import { useState } from 'react'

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
