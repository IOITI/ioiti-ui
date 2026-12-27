import { Button, LiveList, LiveListItem, SegmentedControl } from 'ioiti-ui'
import { useState } from 'react'

import { useLiveOrders } from '../../../samples/live'
import { CHANNEL } from '../../../samples/tables'

const CHOICES = [{ value: 'all', label: 'All' }, ...Object.entries(CHANNEL).map(([value, label]) => ({ value, label }))]

export default function LiveListChosen() {
  const [channel, setChannel] = useState('all')
  const { orders, receive } = useLiveOrders()
  return (
    <div className="max-w-md space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl size="sm" aria-label="Channel" value={channel} onChange={setChannel} options={CHOICES} />
        <Button size="sm" variant="ghost" onClick={receive}>
          An order comes in
        </Button>
      </div>
      {/* Its key: another choice is another list, drawn at once. Only what the server brings is news. */}
      <LiveList key={channel} aria-label="Orders">
        {orders
          .filter((order) => channel === 'all' || order.channel === channel)
          .slice(0, 6)
          .map((order) => (
            <LiveListItem key={order.id} className="flex items-baseline gap-3">
              <span className="font-mono text-muted-foreground">{order.id}</span>
              <span className="min-w-0 flex-1 truncate text-foreground">{order.customer}</span>
              <span className="text-muted-foreground">{CHANNEL[order.channel]}</span>
            </LiveListItem>
          ))}
      </LiveList>
    </div>
  )
}
