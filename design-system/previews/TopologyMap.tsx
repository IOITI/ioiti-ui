import { TopologyMap } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')!).render(
  <div className="w-full max-w-3xl p-5">
    <TopologyMap
      label="The servers of the shop"
      nodes={[
        { id: 'paris', name: 'Paris', status: 'ok', statusLabel: 'Leads', details: ['Since 08:42'] },
        { id: 'lyon', name: 'Lyon', status: 'ok', statusLabel: 'Ready', details: ['Could take over'] },
        { id: 'store', name: 'Store', status: 'ok', details: ['Answers in 48 ms'], row: 1 },
      ]}
      links={[
        { from: 'paris', to: 'lyon', status: 'ok', label: '0.2 s behind', directed: true },
        { from: 'paris', to: 'store', status: 'ok', label: '1.4 s ago' },
        { from: 'lyon', to: 'store', status: 'warning', statusLabel: 'Slow', label: '6 s ago' },
      ]}
    />
  </div>,
)
