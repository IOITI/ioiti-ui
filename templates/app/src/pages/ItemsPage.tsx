import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AdvancedDataTable, PageHeader, QueryState, Skeleton, TextLink, useFormat } from 'ioiti-ui'
import type { ColumnDef } from 'ioiti-ui'
import { useAddressTable } from 'ioiti-ui/react-router'

import { listItems } from '../api'
import { STATUS_LABEL } from '../data'
import type { Item } from '../data'

function Amount({ value }: { value: number }) {
  const { formatMoney } = useFormat()
  return <span className="tabular-nums">{formatMoney(value, 'EUR')}</span>
}

// Sortable where the server sorts by it: the table asks, the server sorts. An item's name opens its page, and grows into its title.
const COLUMNS: ColumnDef<Item>[] = [
  { id: 'name', header: 'Item', accessorKey: 'name', sortable: true, cell: ({ row }) => <TextLink variant="hover" href={`/items/${row.id}`}>{row.name}</TextLink> },
  { id: 'id', header: 'Id', accessorKey: 'id', sortable: true },
  { id: 'owner', header: 'Owner', accessorKey: 'owner', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', cell: ({ row }) => STATUS_LABEL[row.status] },
  { id: 'amount', header: 'Amount', accessorKey: 'amount', sortable: true, align: 'right', cell: ({ row }) => <Amount value={row.amount} /> },
]

/** A list (the gallery's List page): its search, sort and page in the address, each page asked of the server. */
export function ItemsPage() {
  const table = useAddressTable({ pageSize: 10 })
  const { search, sort, page, pageSize = 10 } = table.asked
  const items = useQuery({
    queryKey: ['items', search, sort, page, pageSize],
    queryFn: () => listItems({ search, sort, offset: (page - 1) * pageSize, limit: pageSize }),
    // The rows there stay, dimmed, while the next page comes.
    placeholderData: keepPreviousData,
  })
  return (
    <>
      <PageHeader title="Items" description="Every item, newest first (example data, from src/api.ts)." />
      <QueryState query={items} skeleton={<Skeleton className="h-64 w-full rounded-2xl" />}>
        {(found) => (
          <AdvancedDataTable<Item>
            title="Items"
            searchPlaceholder="Name, owner or id"
            emptyTitle="No item yet"
            data={found.items}
            columns={COLUMNS}
            getRowId={(row) => row.id}
            paging="server"
            total={found.total}
            state={table.state}
            onStateChange={table.onStateChange}
            selectable={false}
          />
        )}
      </QueryState>
    </>
  )
}
