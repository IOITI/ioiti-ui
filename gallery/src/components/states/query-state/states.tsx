import { KpiGrid, KpiTile, QueryState, SegmentedControl, Skeleton } from 'ioiti-ui'
import type { QueryLike } from 'ioiti-ui'
import { useState } from 'react'

type Phase = 'loading' | 'failed' | 'stale' | 'refreshing' | 'loaded'

interface Figures {
  orders: number
  amount: string
  returns: number
  late: number
}

const FIGURES: Figures = { orders: 42, amount: '18,420 €', returns: 3, late: 1 }
const REFUSED = new Error('The server answered 503 Service Unavailable.')

/** A query as TanStack Query gives one (`useQuery`), in each of its states. */
function queryIn(phase: Phase, refetch: () => void): QueryLike<Figures> {
  switch (phase) {
    case 'loading':
      return { isPending: true, error: null, data: undefined }
    case 'failed':
      return { isPending: false, error: REFUSED, data: undefined, refetch }
    case 'stale':
      return { isPending: false, error: REFUSED, data: FIGURES, refetch }
    case 'refreshing':
      return { isPending: false, error: null, data: FIGURES, isPlaceholderData: true }
    case 'loaded':
      return { isPending: false, error: null, data: FIGURES }
  }
}

export default function QueryStateStates() {
  const [phase, setPhase] = useState<Phase>('loading')
  const query = queryIn(phase, () => setPhase('loaded'))
  return (
    <div className="space-y-4">
      <SegmentedControl
        label="State of the query"
        size="sm"
        value={phase}
        onChange={setPhase}
        options={(['loading', 'failed', 'stale', 'refreshing', 'loaded'] as const).map((each) => ({ value: each, label: each }))}
      />
      <QueryState
        query={query}
        skeleton={
          <KpiGrid>
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-[7.5rem] rounded-2xl" />
            ))}
          </KpiGrid>
        }
      >
        {(figures) => (
          <KpiGrid>
            <KpiTile label="Orders" value={figures.orders} />
            <KpiTile label="Amount" value={figures.amount} />
            <KpiTile label="Returns" value={figures.returns} />
            <KpiTile label="Late deliveries" value={figures.late} />
          </KpiGrid>
        )}
      </QueryState>
    </div>
  )
}
