import { KpiGrid, KpiTile, QueryState, useFormat } from 'ioiti-ui'

import { useShopDay } from '../../../samples/live'

// How often its server is asked.
const EVERY = 5_000

export default function KpiTileOnceBack() {
  const { formatMoney, formatNumber } = useFormat()
  const { query } = useShopDay(EVERY)
  return (
    <QueryState query={query} every={EVERY}>
      {(day) => (
        <KpiGrid columns={3}>
          <KpiTile label="Revenue" value={formatMoney(day.revenue)} change={day.change} hint="on yesterday" />
          <KpiTile label="Orders" value={formatNumber(day.orders)} hint="since midnight" />
          <KpiTile label="To pack" value={formatNumber(day.waiting)} hint="before 6 pm" />
        </KpiGrid>
      )}
    </QueryState>
  )
}
