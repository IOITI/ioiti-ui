import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AdvancedDataTable, Badge, DateRangeFilter, FilterBar, PageHeader, param, QueryState, rangeParams, Skeleton, Tabs, TextLink, useFormat } from 'ioiti-ui'
import type { ColumnDef } from 'ioiti-ui'
import { useAddressParam, useAddressRange, useAddressTable } from 'ioiti-ui/react-router'

import { listOrders } from '../samples/server'
import type { ShopOrder } from '../samples/server'

// A list: what it holds, the controls that narrow it, and its rows, a page at a time from the server. Everything the
// reader chose is in the address (?status=late&period=30&q=acme&sort=amount&order=asc&page=2): a reload, Back, or a
// link sent shows the same rows.

const STATUS = param.oneOf(['all', 'open', 'late', 'sent', 'cancelled'], 'all')
const TABS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'late', label: 'Late' },
  { id: 'sent', label: 'Sent' },
  { id: 'cancelled', label: 'Cancelled' },
] as const
const TONE = { open: 'neutral', late: 'danger', sent: 'success', cancelled: 'neutral' } as const

function Amount({ value }: { value: number }) {
  const { formatMoney } = useFormat()
  return <span className="tabular-nums">{formatMoney(value, 'EUR')}</span>
}

// Sortable where the server sorts by it: the table asks, it sorts nothing itself. An order is named as its page names it:
// its name grows into that page's title, and stands there while the order is asked for (RecordPattern).
const COLUMNS: ColumnDef<ShopOrder>[] = [
  { id: 'id', header: 'Order', accessorKey: 'id', sortable: true, cell: ({ row }) => <TextLink variant="hover" href={`/patterns/list/${row.id}`}>{row.id}</TextLink> },
  { id: 'customer', header: 'Customer', accessorKey: 'customer', sortable: true },
  { id: 'day', header: 'Placed', accessorKey: 'day', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', cell: ({ row }) => <Badge tone={TONE[row.status]}>{TABS.find((tab) => tab.id === row.status)?.label}</Badge> },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true, align: 'right', cell: ({ row }) => <Amount value={row.amount} /> },
]

export function ListPattern() {
  const [status, setStatus, hrefOf] = useAddressParam('status', STATUS)
  const [range, setRange] = useAddressRange('period', { default: 'all' })
  const table = useAddressTable({ pageSize: 10 })
  const days = rangeParams(range)
  const asked = table.asked
  const orders = useQuery({
    queryKey: ['orders', status, days.from, days.to, asked.search, asked.sort, asked.page, asked.pageSize],
    queryFn: () =>
      listOrders({
        status,
        ...days,
        q: asked.search,
        sort: asked.sort,
        offset: (asked.page - 1) * (asked.pageSize ?? 10),
        limit: asked.pageSize ?? 10,
      }),
    // The rows there stay, dimmed, while the next page comes.
    placeholderData: keepPreviousData,
  })
  return (
    <>
      <PageHeader title="List page" description="The orders of the shop: narrowed by status and by days, searched and sorted by the server, a page at a time." />
      <FilterBar end={<DateRangeFilter value={range} onChange={setRange} />}>
        <Tabs
          tabs={TABS.map((tab) => ({ ...tab, href: hrefOf(tab.id) }))}
          value={status}
          // Another status starts the table on its first page: two changes of the address, in one moment.
          onChange={(next) => {
            setStatus(next as (typeof TABS)[number]['id'])
            table.onStateChange({ ...table.state, page: 1 })
          }}
          renderContent={false}
        />
      </FilterBar>
      <QueryState query={orders} skeleton={<Skeleton className="h-96 w-full rounded-2xl" />}>
        {(page) => (
          <AdvancedDataTable<ShopOrder>
            title="Orders"
            searchPlaceholder="Search an order, a customer…"
            emptyTitle="No order here"
            data={page.items}
            columns={COLUMNS}
            getRowId={(row) => row.id}
            paging="server"
            total={page.total}
            state={table.state}
            onStateChange={table.onStateChange}
            selectable={false}
          />
        )}
      </QueryState>
    </>
  )
}
