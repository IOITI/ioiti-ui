import { SortableList } from 'ioiti-ui'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

const COLUMNS = [
  { id: 'orders', name: 'Orders', says: 'How many came in' },
  { id: 'returns', name: 'Returns', says: 'How many came back' },
  { id: 'stock', name: 'Stock', says: 'What is left' },
  { id: 'visits', name: 'Visits', says: 'Who looked' },
]

function SortableListColumns() {
  const [columns, setColumns] = useState(COLUMNS)
  return (
    <div className="max-w-sm space-y-3">
      <SortableList label="Columns of the table" value={columns} onChange={setColumns} getKey={(column) => column.id} getName={(column) => column.name}>
        {(column) => (
          <span className="flex flex-wrap justify-between gap-x-3">
            <span className="font-medium">{column.name}</span>
            <span className="text-muted-foreground">{column.says}</span>
          </span>
        )}
      </SortableList>
      <p className="text-sm text-muted-foreground">In the table: {columns.map((column) => column.name).join(', ')}.</p>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="w-full p-5">
    <SortableListColumns />
  </div>,
)
