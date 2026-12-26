import { Button, LiveList, LiveListItem } from 'ioiti-ui'

import { useLiveOrders } from '../../../samples/live'
import { ORDERS } from '../../../samples/tables'

const WAITING = ORDERS.filter((order) => order.status !== 'sent')

export default function LiveListLeaving() {
  const { orders, receive, send } = useLiveOrders(WAITING)
  return (
    <div className="max-w-md space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={orders.length < 2} onClick={() => send(1)}>
          The second one is sent
        </Button>
        <Button size="sm" variant="ghost" onClick={receive}>
          An order comes in
        </Button>
      </div>
      <LiveList aria-label="Orders to send">
        {orders.map((order) => (
          <LiveListItem key={order.id} className="flex items-baseline justify-between gap-3">
            <span className="font-medium text-foreground">{order.customer}</span>
            <span className="text-muted-foreground">Placed on {order.placed}</span>
          </LiveListItem>
        ))}
      </LiveList>
    </div>
  )
}
