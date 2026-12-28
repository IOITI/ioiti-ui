import { Disclosure, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useFormat } from 'ioiti-ui'

/** A day's orders by the half hour: a long list of figures, read when it is asked for. */
const HALF_HOURS = Array.from({ length: 12 }, (_, index) => {
  const minutes = 9 * 60 + index * 30
  return { at: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`, orders: 4 + ((index * 5) % 9), amount: 320 + ((index * 137) % 840) }
})

export default function TableTight() {
  const { formatMoney, formatNumber } = useFormat()
  return (
    <Disclosure variant="boxed" summary="The figures as a table" defaultOpen>
      <Table density="tight" aria-label="Orders by the half hour">
        <TableHead>
          <TableRow>
            <TableHeaderCell>From</TableHeaderCell>
            <TableHeaderCell numeric>Orders</TableHeaderCell>
            <TableHeaderCell numeric>Amount</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {HALF_HOURS.map((slot) => (
            <TableRow key={slot.at}>
              <TableCell className="font-mono text-muted-foreground">{slot.at}</TableCell>
              <TableCell numeric>{formatNumber(slot.orders)}</TableCell>
              <TableCell numeric>{formatMoney(slot.amount, 'EUR')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Disclosure>
  )
}
