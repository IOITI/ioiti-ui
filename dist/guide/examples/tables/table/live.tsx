import { Badge, Button, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useFormat } from 'ioiti-ui'

import { useLiveOrders } from '../../../samples/live'
import { STATUS } from '../../../samples/tables'

export default function TableLive() {
  const { formatMoney } = useFormat()
  const { orders, receive, send } = useLiveOrders()
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={receive}>
          An order comes in
        </Button>
        <Button size="sm" variant="ghost" disabled={orders.length < 3} onClick={() => send(2)}>
          The third one is sent
        </Button>
      </div>
      <Table aria-label="Orders of the day">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Order</TableHeaderCell>
            <TableHeaderCell>Customer</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell numeric>Amount</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody live>
          {orders.slice(0, 6).map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-muted-foreground">{order.id}</TableCell>
              <TableCell className="font-medium text-foreground">{order.customer}</TableCell>
              <TableCell>
                <Badge tone={STATUS[order.status].tone}>{STATUS[order.status].label}</Badge>
              </TableCell>
              <TableCell numeric>{formatMoney(order.amount, 'EUR')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
