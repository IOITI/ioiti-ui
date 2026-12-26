import { Button, IconButton, Input, ItemList } from 'ioiti-ui'
import { Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'

function ItemListRowsOfAForm() {
  const next = useRef(3)
  const [rows, setRows] = useState([
    { id: 1, address: 'ana@example.com' },
    { id: 2, address: 'bo@example.com' },
  ])
  return (
    <div className="max-w-sm space-y-3">
      <ItemList aria-label="Who hears of a late order" className="space-y-2">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-center gap-2">
            <Input aria-label={`Address ${index + 1}`} type="email" defaultValue={row.address} placeholder="name@example.com" />
            <IconButton icon={<Trash2 />} label={`Remove address ${index + 1}`} onClick={() => setRows(rows.filter((each) => each !== row))} />
          </li>
        ))}
      </ItemList>
      <Button size="sm" variant="outline" onClick={() => setRows([...rows, { id: next.current++, address: '' }])} leftIcon={<Plus />}>
        Another address
      </Button>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="w-full p-5">
    <ItemListRowsOfAForm />
  </div>,
)
