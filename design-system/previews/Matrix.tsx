import { Matrix, formatPercent } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

const STOPS = [1, 1.5, 2].map((value) => ({ id: String(value), label: `Stop ${value}%` }))
const TARGETS = [2, 3, 4, 6].map((value) => ({ id: String(value), label: `Target ${value}%` }))
const RESULTS: Record<string, number[]> = { '1': [4.2, 6.8, 2.1, -3.4], '1.5': [5.9, 12.4, 7.7, -1.2], '2': [1.3, 8.6, 3.9, -6.5] }

createRoot(document.getElementById('root')!).render(
  <div className="flex flex-col items-stretch gap-3 p-5">
    <Matrix
      aria-label="Result by stop and target"
      rows={STOPS}
      columns={TARGETS}
      value={(stop, target) => RESULTS[stop]?.[TARGETS.findIndex((column) => column.id === target)]}
      format={(value) => formatPercent(value, true, 1)}
      corner="Stop ↓ · Target →"
      marked={{ row: '1.5', column: '3', label: 'Best' }}
    />
  </div>,
)
