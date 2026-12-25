import { Button, LiveList, LiveListItem, useFormat } from 'ioiti-ui'

import { useLiveOrders } from '../../../samples/live'

export default function LiveListArrivals() {
  const { formatMoney } = useFormat()
  const { orders, receive } = useLiveOrders()
  return (
    <div className="max-w-md space-y-4">
      <Button size="sm" variant="outline" onClick={receive}>
        An order comes in
      </Button>
      {/* The five newest: one that comes takes the oldest one's place. */}
      <LiveList aria-label="Latest orders">
        {orders.slice(0, 5).map((order) => (
          <LiveListItem key={order.id} className="flex items-baseline gap-3">
            <span className="font-mono text-muted-foreground">{order.id}</span>
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">{order.customer}</span>
            <span className="tabular-nums">{formatMoney(order.amount, 'EUR')}</span>
          </LiveListItem>
        ))}
      </LiveList>
    </div>
  )
}
