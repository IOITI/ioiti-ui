import { ShowMore } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

const CHANGES = ['Order 2026-0042 placed', 'Order 2026-0041 sent', 'A note added to order 2026-0040', 'Order 2026-0039 sent']

createRoot(document.getElementById('root')!).render(
  <div className="flex flex-col items-stretch gap-3 p-5">
    <ul className="space-y-1.5 text-sm">
      {CHANGES.map((change) => (
        <li key={change}>{change}</li>
      ))}
    </ul>
    <ShowMore shown={4} total={12} onShowAll={() => {}} />
    <ShowMore shown={30} total={412}>The newest 30 of 412 days.</ShowMore>
  </div>,
)
