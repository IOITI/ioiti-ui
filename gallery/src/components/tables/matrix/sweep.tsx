import { Matrix, useFormat } from 'ioiti-ui'
import { useState } from 'react'

const DISCOUNTS = [0, 5, 10, 15].map((value) => ({ id: String(value), label: `${value}% off` }))
const DELAYS = [1, 2, 3, 5].map((value) => ({ id: String(value), label: `${value} day${value === 1 ? '' : 's'}` }))

/** What a week of orders came to against the week before, for each discount and each delivery delay tried: made up. */
const change = (discount: string, delay: string) => {
  if (discount === '15' && delay === '5') return null
  return Math.round((Number(discount) * 1.1 - Number(delay) * 2.4 - (Number(discount) === 15 ? 9 : 0) + 3) * 10) / 10
}

export default function MatrixSweep() {
  const { formatPercent } = useFormat()
  const [opened, setOpened] = useState<string | null>(null)
  return (
    <div className="space-y-3">
      <Matrix
        aria-label="Orders against the week before, by discount and delivery delay"
        rows={DISCOUNTS}
        columns={DELAYS}
        value={change}
        format={(value) => formatPercent(value, true, 1)}
        corner="Discount ↓ · Delivery →"
        marked={{ row: '10', column: '1', label: 'Best' }}
        onCellPress={(discount, delay) => setOpened(`${discount}% off, delivered in ${delay} day${delay === '1' ? '' : 's'}`)}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {opened ? `Opened: ${opened}.` : 'A cell opens its week.'}
      </p>
    </div>
  )
}
