import { Button, KpiGrid, KpiTile, ProgressBar, WorkState } from 'ioiti-ui'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

const DAYS = 24

function Preview() {
  const [read, setRead] = useState(9)
  const running = read < DAYS
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setRead(read + 1), 160)
    return () => clearTimeout(timer)
  }, [running, read])
  return (
    <div className="w-full p-5">
      <WorkState
        pending={running}
        done={!running}
        doneText="Report ready"
        work={<ProgressBar className="max-w-md" label="Reading the orders" value={read} max={DAYS} valueText={`${read} of ${DAYS} days`} />}
      >
        <KpiGrid columns={3}>
          <KpiTile label="Revenue" value="€42,400.00" change={6.2} hint="on November" />
          <KpiTile label="Orders" value="812" change={3.1} hint="on November" />
          <KpiTile label="Returned" value="2.4%" />
        </KpiGrid>
        <Button size="sm" variant="outline" className="self-start" onClick={() => setRead(0)}>
          Make it again
        </Button>
      </WorkState>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
