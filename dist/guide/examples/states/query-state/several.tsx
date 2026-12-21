import { Panel, QueryState, SegmentedControl, Skeleton } from 'ioiti-ui'
import type { QueryLike } from 'ioiti-ui'
import { useState } from 'react'

type Phase = 'one arrived' | 'one failed' | 'both arrived'

interface Customer {
  name: string
  city: string
}

const CUSTOMER: Customer = { name: 'Atelier Lumen', city: 'Lyon' }

export default function QueryStateSeveral() {
  const [phase, setPhase] = useState<Phase>('one arrived')
  // Two queries, as TanStack Query gives them: the customer, and how many orders they made.
  const customer: QueryLike<Customer> = { isPending: false, error: null, data: CUSTOMER }
  const orders: QueryLike<number> =
    phase === 'one arrived'
      ? { isPending: true, error: null, data: undefined }
      : phase === 'one failed'
        ? { isPending: false, error: new Error('The orders could not be counted.'), data: undefined, refetch: () => setPhase('both arrived') }
        : { isPending: false, error: null, data: 18 }
  return (
    <div className="space-y-4">
      <SegmentedControl
        label="State of the queries"
        size="sm"
        value={phase}
        onChange={setPhase}
        options={(['one arrived', 'one failed', 'both arrived'] as const).map((each) => ({ value: each, label: each }))}
      />
      <Panel title="Customer" density="compact">
        {/* Shown once both are there, their data handed on in their order, each with its own type. */}
        <QueryState queries={[customer, orders]} skeleton={<Skeleton className="h-12 w-full" />}>
          {([who, count]) => (
            <p className="text-sm">
              <span className="font-medium">{who.name}</span>, {who.city}: {count} orders.
            </p>
          )}
        </QueryState>
      </Panel>
    </div>
  )
}
