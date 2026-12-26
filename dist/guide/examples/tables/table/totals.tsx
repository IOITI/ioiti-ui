import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow, useFormat } from 'ioiti-ui'

import { ORDERS } from '../../../samples/tables'

/** Each customer's orders and what they come to, the largest first. */
const BY_CUSTOMER = Object.entries(
  ORDERS.reduce<Record<string, { orders: number; amount: number }>>((sums, order) => {
    const sum = (sums[order.customer] ??= { orders: 0, amount: 0 })
    sum.orders += 1
    sum.amount += order.amount
    return sums
  }, {}),
)
  .map(([customer, sum]) => ({ customer, ...sum }))
  .sort((a, b) => b.amount - a.amount)
  .slice(0, 5)

export default function TableTotals() {
  const { formatMoney, formatNumber } = useFormat()
  return (
    <Table aria-label="Orders by customer">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Customer</TableHeaderCell>
          <TableHeaderCell numeric>Orders</TableHeaderCell>
          <TableHeaderCell numeric>Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {BY_CUSTOMER.map((row) => (
          <TableRow key={row.customer}>
            <TableCell className="text-foreground">{row.customer}</TableCell>
            <TableCell numeric>{formatNumber(row.orders)}</TableCell>
            <TableCell numeric>{formatMoney(row.amount, 'EUR')}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableHeaderCell>All five</TableHeaderCell>
          <TableCell numeric>{formatNumber(BY_CUSTOMER.reduce((sum, row) => sum + row.orders, 0))}</TableCell>
          <TableCell numeric>{formatMoney(BY_CUSTOMER.reduce((sum, row) => sum + row.amount, 0), 'EUR')}</TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  )
}
