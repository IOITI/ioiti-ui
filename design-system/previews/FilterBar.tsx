import { ALL_TIME, Button, DateRangeFilter, FilterBar, Tabs } from 'ioiti-ui'
import type { DateRange } from 'ioiti-ui'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

function Preview() {
  const [status, setStatus] = useState('open')
  const [range, setRange] = useState<DateRange>(ALL_TIME)
  return (
    <div className="p-5">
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
        <Tabs tabs={[{ id: 'open', label: 'Open' }, { id: 'closed', label: 'Closed' }, { id: 'all', label: 'All' }]} value={status} onChange={setStatus} renderContent={false} />
      </FilterBar>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
