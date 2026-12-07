import { ALL_TIME, Button, DateRangeFilter, FilterBar, Panel, Tabs } from 'ioiti-ui'
import type { DateRange } from 'ioiti-ui'
import { Download } from 'lucide-react'
import { useState } from 'react'

const STATUSES = [
  { id: 'open', label: 'Open' },
  { id: 'closed', label: 'Closed' },
  { id: 'all', label: 'All' },
]

export default function FilterBarAboveAList() {
  const [status, setStatus] = useState('open')
  const [range, setRange] = useState<DateRange>(ALL_TIME)
  return (
    <div className="flex flex-col gap-6">
      {/* The tabs at its start; the range and the export at its end, going under on a phone. */}
      <FilterBar
        end={
          <>
            <DateRangeFilter value={range} onChange={setRange} />
            <Button variant="outline" size="sm" leftIcon={<Download />}>
              Export
            </Button>
          </>
        }
      >
        <Tabs tabs={STATUSES} value={status} onChange={setStatus} renderContent={false} />
      </FilterBar>
      <Panel title="Orders" description={`The ${status} orders of the range chosen.`}>
        <p className="text-sm text-muted-foreground">The list of orders.</p>
      </Panel>
    </div>
  )
}
