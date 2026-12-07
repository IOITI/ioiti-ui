import { Badge, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useFormat } from 'ioiti-ui'

import { ORDERS, STATUS } from '../../../samples/tables'

/** Thirty orders, made up from the first ten: more than a panel should show at once. */
const MANY = Array.from({ length: 30 }, (_, index) => {
  const model = ORDERS[index % ORDERS.length]
  return { ...model, id: `2026-${String(42 - index).padStart(4, '0')}` }
})

export default function TableCapped() {
  const { formatMoney } = useFormat()
  return (
    <Table density="compact" maxHeight="16rem" aria-label="This month's orders">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Order</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell numeric>Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {MANY.map((order) => (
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
  )
}
