import { Button, Freshness, KpiGrid, KpiTile, QueryState, Section, SignedValue, useFormat } from 'ioiti-ui'

import { useShopDay } from '../../../samples/live'

// How often the page asks its server: the query's refetchInterval, and what QueryState is told.
const EVERY = 2_000

export default function FreshnessPolled() {
  const { formatMoney } = useFormat()
  const { query, answers, toggle } = useShopDay(EVERY)
  return (
    <Section
      title="Today"
      action={
        <div className="flex items-center gap-4">
          <Freshness query={query} every={EVERY} />
          <Button size="sm" variant="outline" onClick={toggle}>
            {answers ? 'Stop the server' : 'Start it again'}
          </Button>
        </div>
      }
    >
      <QueryState query={query} every={EVERY}>
        {(day) => (
          <KpiGrid columns={3}>
            <KpiTile label="Orders" value={day.orders} change={day.change} />
            <KpiTile label="Revenue" value={formatMoney(day.revenue)} />
            <KpiTile label="Against yesterday" value={<SignedValue value={day.change} kind="percent" animate />} />
          </KpiGrid>
        )}
      </QueryState>
    </Section>
  )
}
