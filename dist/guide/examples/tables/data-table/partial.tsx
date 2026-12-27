import { AdvancedDataTable, Badge, useFormat } from 'ioiti-ui'
import type { ColumnDef } from 'ioiti-ui'
import { useEffect, useRef, useState } from 'react'

import { ORDERS, STATUS } from '../../../samples/tables'
import type { Order } from '../../../samples/tables'

function Amount({ value }: { value: number }) {
  const { formatMoney } = useFormat()
  return <span className="tabular-nums">{formatMoney(value, 'EUR')}</span>
}

const COLUMNS: ColumnDef<Order>[] = [
  { id: 'id', header: 'Order', accessorKey: 'id', sortable: true, cell: ({ value }) => <span className="font-mono">{value}</span> },
  { id: 'customer', header: 'Customer', accessorKey: 'customer', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', cell: ({ row }) => <Badge tone={STATUS[row.status].tone}>{STATUS[row.status].label}</Badge> },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true, align: 'right', cell: ({ value }) => <Amount value={value} /> },
]

/** How many orders the shop has; the page loads its newest ten, and ten more each time it is asked. */
const TOTAL = 248
/** The ten orders before those loaded, made up from the first ten: older numbers, the same shop. */
const older = (loaded: number): Order[] =>
  ORDERS.map((order, index) => ({ ...order, id: `2026-${String(32 - (loaded - 10) - index).padStart(4, '0')}`, status: 'sent' }))

export default function DataTablePartial() {
  const [orders, setOrders] = useState(ORDERS)
  const [loadingMore, setLoadingMore] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const loadMore = () => {
    setLoadingMore(true)
    // As a request would: the next ten come a moment later.
    timer.current = window.setTimeout(() => {
      setOrders((loaded) => [...loaded, ...older(loaded.length)])
      setLoadingMore(false)
    }, 600)
  }

  return (
    <AdvancedDataTable
      title="Orders"
      searchPlaceholder="Find an order or a customer"
      data={orders}
      columns={COLUMNS}
      getRowId={(order) => order.id}
      defaultPageSize={5}
      selectable={false}
      total={TOTAL}
      totalNote="The newest first: a search finds among those loaded."
      onLoadMore={orders.length < 30 ? loadMore : undefined}
      loadingMore={loadingMore}
    />
  )
}
