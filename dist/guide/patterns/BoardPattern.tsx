import { useQuery } from '@tanstack/react-query'
import { Columns, PageHeader, Panel, QueryState, Skeleton, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'

import { readCarrier, readQueues, readServices } from '../samples/server'

// A board: panels side by side, each with its own query, each loading and failing on its own. One of them fails here
// on purpose: its panel says so, with Try again, and the others are not held back by it.

function Services() {
  const services = useQuery({ queryKey: ['services'], queryFn: readServices, refetchInterval: 30_000 })
  return (
    <Panel title="Services" description="Each part of the shop, and how it is.">
      <QueryState query={services} skeleton={<Skeleton className="h-28 w-full" />}>
        {(list) => (
          <ul className="flex flex-col gap-3">
            {list.map((service) => (
              <li key={service.name} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  <span className="font-medium">{service.name}</span>
                  <span className="block text-xs text-muted-foreground">{service.detail}</span>
                </span>
                <StatusBadge status={service.status} />
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </Panel>
  )
}

function Queues() {
  const queues = useQuery({ queryKey: ['queues'], queryFn: readQueues, refetchInterval: 10_000 })
  return (
    <Panel title="Queues" description="What waits to be done." density="compact">
      <QueryState query={queues} skeleton={<Skeleton className="h-28 w-full" />}>
        {(list) => (
          <Table density="compact" aria-label="Queues">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Queue</TableHeaderCell>
                <TableHeaderCell numeric>Waiting</TableHeaderCell>
                <TableHeaderCell numeric>Oldest</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((queue) => (
                <TableRow key={queue.name}>
                  <TableCell>{queue.name}</TableCell>
                  <TableCell numeric>{queue.waiting}</TableCell>
                  <TableCell numeric>{queue.oldest}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </QueryState>
    </Panel>
  )
}

function Carrier() {
  const carrier = useQuery({ queryKey: ['carrier'], queryFn: readCarrier })
  return (
    <Panel title="Parcels" description="What the carrier has of ours today.">
      <QueryState query={carrier} skeleton={<Skeleton className="h-16 w-full" />}>
        {(today) => <p className="text-sm">{today.parcels} parcels on their way.</p>}
      </QueryState>
    </Panel>
  )
}

export function BoardPattern() {
  return (
    <>
      <PageHeader title="Board page" description="The shop at a glance: each panel reads its own part, and says on its own when it cannot." />
      <Columns>
        <Services />
        <Queues />
      </Columns>
      <Carrier />
    </>
  )
}
