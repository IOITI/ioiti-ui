import { Button, Freshness, LiveValue, QueryState, useFormat } from 'ioiti-ui'

import { useShopDay } from '../../../samples/live'

// The query's own refetchInterval.
const EVERY = 2_000

export default function QueryStateAskedAgain() {
  const { formatMoney } = useFormat()
  const { query, answers, toggle } = useShopDay(EVERY)
  return (
    <div className="space-y-4">
      <QueryState query={query} every={EVERY} className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        {(day) => (
          <>
            <p className="text-sm text-muted-foreground">
              <LiveValue value={day.revenue} format={(value) => formatMoney(value)} className="text-xl font-semibold" /> sold,{' '}
              <LiveValue value={day.waiting} invert className="font-medium" /> orders to pack
            </p>
            {/* In a QueryState that says how often it asks, it needs nothing else. */}
            <Freshness />
          </>
        )}
      </QueryState>
      <Button size="sm" variant="outline" onClick={toggle}>
        {answers ? 'Stop the server' : 'Start it again'}
      </Button>
    </div>
  )
}
