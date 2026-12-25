import { Button, Freshness, KpiGrid, KpiTile, QueryState, Section } from 'ioiti-ui'
import type { QueryLike } from 'ioiti-ui'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

const EVERY = 2_000

function Preview() {
  const [answers, setAnswers] = useState(true)
  const [last, setLast] = useState(() => ({ orders: 214, at: Date.now() }))
  useEffect(() => {
    if (!answers) return
    const timer = setInterval(() => setLast(({ orders }) => ({ orders: orders + 1, at: Date.now() })), EVERY)
    return () => clearInterval(timer)
  }, [answers])
  const query: QueryLike<{ orders: number }> = { isPending: false, error: null, data: last, dataUpdatedAt: last.at }
  return (
    <div className="w-full p-5">
      <Section
        title="Today"
        action={
          <div className="flex items-center gap-4">
            <Freshness query={query} every={EVERY} />
            <Button size="sm" variant="outline" onClick={() => setAnswers(!answers)}>
              {answers ? 'Stop the server' : 'Start it again'}
            </Button>
          </div>
        }
      >
        <QueryState query={query} every={EVERY}>
          {({ orders }) => (
            <KpiGrid columns={3}>
              <KpiTile label="Orders" value={orders} change={6.5} />
              <KpiTile label="Revenue" value={`${(orders * 85.2).toLocaleString('en-GB', { maximumFractionDigits: 0 })} €`} />
              <KpiTile label="To pack" value={(orders * 5) % 17} />
            </KpiGrid>
          )}
        </QueryState>
      </Section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
