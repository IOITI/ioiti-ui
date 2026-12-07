import { ShowMore } from 'ioiti-ui'
import { useId, useState } from 'react'

const CHANGES = [
  'The delivery address of order 2026-0042 corrected',
  'Order 2026-0041 sent',
  'A note added to order 2026-0040',
  'Order 2026-0039 sent',
  'The daily limit raised to 250 orders',
  'Order 2026-0038 sent',
  'Order 2026-0037 placed',
  'Order 2026-0036 sent',
  'A refund made on order 2026-0035',
  'Order 2026-0034 sent',
  'Order 2026-0033 placed',
  'The shop closed for the bank holiday',
]
const FIRST = 4

export default function ShowMoreList() {
  const [all, setAll] = useState(false)
  const id = useId()
  const shown = all ? CHANGES : CHANGES.slice(0, FIRST)
  return (
    <div className="space-y-3">
      <ul id={id} className="space-y-1.5 text-sm">
        {shown.map((change) => (
          <li key={change}>{change}</li>
        ))}
      </ul>
      <ShowMore shown={shown.length} total={CHANGES.length} controls={id} onShowAll={() => setAll(true)} onShowFewer={() => setAll(false)} />
    </div>
  )
}
