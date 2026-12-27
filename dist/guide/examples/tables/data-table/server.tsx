import { AdvancedDataTable, Badge, CodeBlock, useFormat } from 'ioiti-ui'
import type { ColumnDef, DataTableState } from 'ioiti-ui'
import { useEffect, useRef, useState } from 'react'

import { ORDERS, STATUS } from '../../../samples/tables'
import type { Order } from '../../../samples/tables'

function Amount({ value }: { value: number }) {
  const { formatMoney } = useFormat()
  return <span className="tabular-nums">{formatMoney(value, 'EUR')}</span>
}

// Sortable where the server sorts by it, filterable where it filters: the table asks, it does neither itself.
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

/** The server, made up: sixty-four orders it searches, filters, sorts and pages, as an API would. */
const ARCHIVE: Order[] = Array.from({ length: 64 }, (_, index) => {
  const model = ORDERS[index % ORDERS.length]
  return { ...model, id: `2026-${String(64 - index).padStart(4, '0')}`, amount: Math.round(model.amount * (1 + (index % 7) / 10)) }
})

interface Answer {
  rows: Order[]
  total: number
  counts: Record<string, Record<string, number>>
}

function serve({ search, filters, sort, page, pageSize = 5 }: DataTableState): Answer {
  const query = search.trim().toLowerCase()
  const found = ARCHIVE.filter((order) => !query || order.id.includes(query) || order.customer.toLowerCase().includes(query))
  const statuses = filters.status ?? []
  const left = found.filter((order) => statuses.length === 0 || statuses.includes(order.status))
  const by = sort?.column as keyof Order | undefined
  const sorted = by ? [...left].sort((a, b) => (sort?.direction === 'asc' ? 1 : -1) * (a[by] > b[by] ? 1 : a[by] < b[by] ? -1 : 0)) : left
  const counts: Record<string, number> = {}
  for (const order of found) counts[order.status] = (counts[order.status] ?? 0) + 1
  return { rows: sorted.slice((page - 1) * pageSize, page * pageSize), total: left.length, counts: { status: counts } }
}

const FIRST: DataTableState = { search: '', filters: {}, sort: null, page: 1, pageSize: 5 }

export default function DataTableServer() {
  // As a page reads it from its address, and asks its server with it.
  const [state, setState] = useState<DataTableState>(FIRST)
  const [answer, setAnswer] = useState(() => serve(FIRST))
  const [refreshing, setRefreshing] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const ask = (next: DataTableState) => {
    setState(next)
    setRefreshing(true)
    window.clearTimeout(timer.current)
    // As a request would: the page asked for comes a moment later, the one there dimmed meanwhile.
    timer.current = window.setTimeout(() => {
      setAnswer(serve(next))
      setRefreshing(false)
    }, 350)
  }

  return (
    <div className="space-y-4">
      <AdvancedDataTable
        title="Orders"
        searchPlaceholder="Find an order or a customer"
        paging="server"
        data={answer.rows}
        total={answer.total}
        filterCounts={answer.counts}
        refreshing={refreshing}
        columns={COLUMNS}
        getRowId={(order) => order.id}
        selectable={false}
        state={state}
        onStateChange={ask}
      />
      <CodeBlock language="json" label="What the page asks its server" code={JSON.stringify(state, null, 2)} />
    </div>
  )
}
