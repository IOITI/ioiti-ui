// What the Motion page plays of the things that take time: the figures of a tab come back to.
import { Button, KpiGrid, KpiTile, QueryState, useFormat } from 'ioiti-ui'
import type { QueryLike } from 'ioiti-ui'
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
