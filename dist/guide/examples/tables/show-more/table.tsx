import { ShowMore, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useFormat } from 'ioiti-ui'
import { useId, useState } from 'react'

/** Thirty days of orders, the newest first, made up. */
const DAYS = Array.from({ length: 30 }, (_, index) => ({ day: `${30 - index} Oct`, orders: 140 + ((index * 37) % 90), late: (index * 3) % 7 }))
const FIRST = 5

export default function ShowMoreTable() {
  const { formatNumber } = useFormat()
  const [all, setAll] = useState(false)
  const id = useId()
  const shown = all ? DAYS : DAYS.slice(0, FIRST)
  return (
    <div className="space-y-3">
      <Table id={id} density="compact" aria-label="Orders by day">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Day</TableHeaderCell>
            <TableHeaderCell numeric>Orders</TableHeaderCell>
            <TableHeaderCell numeric>Late</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {shown.map((row) => (
            <TableRow key={row.day}>
              <TableCell>{row.day}</TableCell>
              <TableCell numeric>{formatNumber(row.orders)}</TableCell>
              <TableCell numeric>{formatNumber(row.late)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {/* The page's own words say which ones are shown; without them, "5 of 30 shown." */}
      <ShowMore shown={shown.length} total={DAYS.length} controls={id} onShowAll={() => setAll(true)} onShowFewer={() => setAll(false)}>
        {all ? `All ${DAYS.length} days.` : `The newest ${FIRST} of ${DAYS.length} days.`}
      </ShowMore>
    </div>
  )
}
