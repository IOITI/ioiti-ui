import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { FilterBar, LineChart, PageHeader, param, QueryState, SegmentedControl, Skeleton } from 'ioiti-ui'
import { useAddressParam } from 'ioiti-ui/react-router'

import { readVisits } from '../samples/server'

// A tool: one instrument as large as the window, its controls in a bar above it, what it shows kept in the address.

const HOURS = param.oneOf(['24', '48', '168'], '48')
const SPANS = [
  { value: '24', label: 'A day' },
  { value: '48', label: 'Two days' },
  { value: '168', label: 'A week' },
] as const
const SERIES = [{ key: 'visits', label: 'Visits' }]

export function ToolPattern() {
  const [hours, setHours] = useAddressParam('hours', HOURS)
  const visits = useQuery({ queryKey: ['visits', hours], queryFn: () => readVisits(Number(hours)), placeholderData: keepPreviousData })
  return (
    <>
      <PageHeader title="Tool page" description="The visits of the shop, an hour a point: one chart as large as the window, its span chosen above it." />
      <FilterBar>
        <SegmentedControl label="Span" size="sm" options={[...SPANS]} value={hours} onChange={(next) => setHours(next)} />
      </FilterBar>
      <QueryState query={visits} skeleton={<Skeleton className="h-[28rem] w-full rounded-2xl" />}>
        {(points) => <LineChart aria-label="Visits by hour" data={points} series={SERIES} height={448} area />}
      </QueryState>
    </>
  )
}
