import { BarChart, Button, KpiGrid, KpiTile, ProgressBar, useFormat, WorkState } from 'ioiti-ui'
import { useEffect, useState } from 'react'

const DAYS = 24
const WEEKS = [9_840, 11_320, 8_760, 12_480].map((revenue, week) => ({ label: `Week ${week + 1}`, revenue }))

export default function WorkStateReport() {
  // How many days the server has read; none before it is asked, nor once it is stopped.
  const [read, setRead] = useState<number | null>(DAYS)
  const { formatMoney } = useFormat()
  const running = read !== null && read < DAYS

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setRead(read + 1), 80)
    return () => window.clearTimeout(timer)
  }, [running, read])

  return (
    <WorkState
      pending={running}
      done={read === DAYS}
      doneText="Report ready"
      work={
        <div className="flex max-w-md flex-col items-start gap-4">
          <ProgressBar className="w-full" label="Reading the orders" value={read ?? 0} max={DAYS} valueText={`${read ?? 0} of ${DAYS} days`} />
          <Button size="sm" variant="outline" onClick={() => setRead(null)}>
            Stop
          </Button>
        </div>
      }
    >
      {read === null ? (
        <p className="text-sm text-muted-foreground">Stopped before the end: there is no report.</p>
      ) : (
        <>
          <KpiGrid columns={3}>
            <KpiTile label="Revenue" value={formatMoney(42_400, 'EUR')} change={6.2} hint="on November" />
            <KpiTile label="Orders" value="812" change={3.1} hint="on November" />
            <KpiTile label="Returned" value="2.4%" />
          </KpiGrid>
          <BarChart aria-label="Revenue by week" data={WEEKS} series={[{ key: 'revenue', label: 'Revenue' }]} height={180} formatValue={(value) => formatMoney(value, 'EUR')} />
        </>
      )}
      <Button size="sm" variant="outline" className="self-start" onClick={() => setRead(0)}>
        Make it again
      </Button>
    </WorkState>
  )
}
