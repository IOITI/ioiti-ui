import { AdvancedDataTable, Badge, Button, useFormat } from 'ioiti-ui'
import type { ColumnDef } from 'ioiti-ui'

import { useLiveOrders } from '../../../samples/live'
import { STATUS } from '../../../samples/tables'
import type { Order } from '../../../samples/tables'

function Amount({ value }: { value: number }) {
  const { formatMoney } = useFormat()
  return <span className="tabular-nums">{formatMoney(value, 'EUR')}</span>
}

const COLUMNS: ColumnDef<Order>[] = [
  { id: 'id', header: 'Order', accessorKey: 'id', sortable: true, cell: ({ value }) => <span className="font-mono">{value}</span> },
  { id: 'customer', header: 'Customer', accessorKey: 'customer', sortable: true },
  {
    id: 'status',
    header: 'Status',
    accessorKey: 'status',
    filterable: true,
    filterDisplay: 'list',
    filterOptions: Object.entries(STATUS).map(([value, { label }]) => ({ value, label })),
    cell: ({ row }) => <Badge tone={STATUS[row.status].tone}>{STATUS[row.status].label}</Badge>,
  },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true, align: 'right', cell: ({ value }) => <Amount value={value} /> },
]

export default function DataTableLive() {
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
      <AdvancedDataTable
        live
        title="Orders"
        searchPlaceholder="Find an order or a customer"
        data={orders}
        columns={COLUMNS}
        getRowId={(order) => order.id}
        rowLabel={(order) => `order ${order.id}`}
        defaultPageSize={5}
        renderSubComponent={(order) => <p className="text-sm text-muted-foreground">Placed on {order.placed} by {order.customer}.</p>}
      />
    </div>
  )
}
