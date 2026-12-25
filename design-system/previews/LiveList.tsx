import { Button, LiveList, LiveListItem, formatMoney } from 'ioiti-ui'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

const CUSTOMERS = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark', 'Wayne']
const order = (number: number) => ({ id: `2026-${String(number).padStart(4, '0')}`, customer: CUSTOMERS[number % CUSTOMERS.length], amount: 180 + ((number * 137) % 900) })

function Orders() {
  const [newest, setNewest] = useState(42)
  return (
    <div className="max-w-md space-y-4 p-5">
      <Button size="sm" variant="outline" onClick={() => setNewest(newest + 1)}>
        An order comes in
      </Button>
      <LiveList aria-label="Latest orders">
        {[0, 1, 2, 3].map((back) => order(newest - back)).map(({ id, customer, amount }) => (
          <LiveListItem key={id} className="flex items-baseline gap-3">
            <span className="font-mono text-muted-foreground">{id}</span>
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">{customer}</span>
            <span className="tabular-nums">{formatMoney(amount, 'EUR')}</span>
          </LiveListItem>
        ))}
      </LiveList>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Orders />)
