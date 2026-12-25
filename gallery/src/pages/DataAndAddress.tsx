import { useQuery } from '@tanstack/react-query'
import { Button, CodeBlock, DateRangeFilter, ErrorText, FilterBar, PageHeader, Panel, param, QueryState, rangeParams, Skeleton, StatusBadge, Tabs, TextLink } from 'ioiti-ui'
import { useAction } from 'ioiti-ui/react-query'
import { useAddressParam, useAddressRange } from 'ioiti-ui/react-router'
import { useLocation } from 'react-router'

import { Demo, Rule } from '../parts'
import { readServices, ServerError } from '../samples/server'

const VIEW = param.oneOf(['orders', 'returns', 'invoices'], 'orders')
const VIEWS = [
  { id: 'orders', label: 'Orders' },
  { id: 'returns', label: 'Returns' },
  { id: 'invoices', label: 'Invoices' },
] as const

function AQuery() {
  const services = useQuery({ queryKey: ['services'], queryFn: readServices })
  return (
    <div className="w-full">
      <QueryState query={services} skeleton={<Skeleton className="h-24 w-full" />}>
        {(list) => (
          <ul className="flex flex-col gap-2">
            {list.map((service) => (
              <li key={service.name} className="flex items-center justify-between gap-3 text-sm">
                {service.name}
                <StatusBadge status={service.status} />
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}

function AnAction() {
  const save = useAction({
    mutationFn: () => new Promise<void>((resolve) => window.setTimeout(resolve, 600)),
    success: { title: 'Note saved' },
  })
  const refused = useAction({
    mutationFn: () => new Promise<void>((_, reject) => window.setTimeout(() => reject(new ServerError(409, 'Changed by someone else meanwhile: open it again.')), 600)),
    failure: 'inline',
  })
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" pending={save.isPending} onClick={() => save.mutate()}>
          Save the note
        </Button>
        <Button size="sm" variant="outline" pending={refused.isPending} onClick={() => refused.mutate()}>
          Save over another’s
        </Button>
      </div>
      <ErrorText error={refused.error} />
    </div>
  )
}

function TheAddress() {
  const [view, setView, hrefOf] = useAddressParam('view', VIEW)
  const [range, setRange] = useAddressRange('period', { default: 30 })
  const { search } = useLocation()
  const days = rangeParams(range)
  return (
    <div className="flex w-full flex-col gap-4">
      <FilterBar end={<DateRangeFilter value={range} onChange={setRange} />}>
        <Tabs tabs={VIEWS.map((each) => ({ ...each, href: hrefOf(each.id) }))} value={view} onChange={(next) => setView(next as (typeof VIEWS)[number]['id'])} renderContent={false} />
      </FilterBar>
      <p className="text-sm">
        The {view} from {days.from ?? 'the start'} to {days.to ?? 'today'}. The address says: <code className="font-mono text-xs">{search || '(nothing: the defaults)'}</code>
      </p>
    </div>
  )
}

export function DataAndAddress() {
  return (
    <>
      <PageHeader
        title="Data and the address"
        description="What a page fetches, what it does, and what the reader chose: given to the package as they are, said the same way on every page, and kept where a reload finds them."
      />
      <Demo
        id="a-query"
        title="A query, in each of its states"
        description="QueryState given the query as TanStack Query gives it: the skeleton while nothing has arrived, the failure with Try again, an earlier answer dimmed while the next comes, and its data handed on, typed."
        names={['QueryState']}
        className="flex w-full"
      >
        <AQuery />
      </Demo>
      <Demo
        id="an-action"
        title="An action that says how it went"
        description="useAction is useMutation, that asks again the queries it changed before it is done, says so in a toast, and never fails in silence: in a toast, or where the page draws it (ErrorText, ConfirmAction)."
        names={['useAction']}
        from="ioiti-ui/react-query"
      >
        <AnAction />
      </Demo>
      <Demo
        id="the-address"
        title="What the reader chose, in the address"
        description="A tab and a range of days read from the address and written back: a reload, Back or a link sent shows the same. The last 30 days are kept as such (period=30), and its default not written."
        names={['useAddressParam', 'useAddressRange', 'useAddressTable']}
        from="ioiti-ui/react-router"
        className="flex w-full"
      >
        <TheAddress />
      </Demo>
      <Panel
        id="polling"
        title="A query asked again by itself"
        description="Told how often it is asked (every, its refetchInterval), QueryState mutes the figures it holds once the answers stop. Freshness says whether they come, and a list given live marks what they bring."
      >
        <CodeBlock
          language="tsx"
          copyable={false}
          code={`const orders = useQuery({ queryKey: ['orders'], queryFn: readOrders, refetchInterval: 5_000 })

<PageHeader title="Orders" actions={<Freshness query={orders} every={5_000} />} />
<QueryState query={orders} every={5_000}>
  {(list) => (
    <LiveList>
      {list.map((order) => <LiveListItem key={order.id}>{order.customer}</LiveListItem>)}
    </LiveList>
  )}
</QueryState>`}
        />
        <p className="mt-3 text-sm text-muted-foreground">
          Played on the page of <TextLink href="/foundations/motion">Motion</TextLink>; each on its own page:{' '}
          <TextLink href="/components/states/freshness">Freshness</TextLink>,{' '}
          <TextLink href="/components/tables/live-list">LiveList</TextLink>.
        </p>
      </Panel>
      <Panel id="events" title="A server's events" description="useEventStream: each named event handed its data parsed, whether the stream is there, and a word once it is back after a cut.">
        <CodeBlock
          language="tsx"
          copyable={false}
          code={`const { connected } = useEventStream<{ quote: Quote }>(\`/api/assets/\${id}/live\`, {
  quote: (quote) => chart.update(quote),
}, {
  // What was sent while it was cut is lost: read it again.
  onReconnect: () => void queryClient.invalidateQueries({ queryKey: ['bars', id] }),
})

// Whether it is there, for the reader; at, the moment its last event came.
<Freshness connected={connected} at={at} />`}
        />
      </Panel>
      <Panel title="Rules">
        <ul className="flex flex-col gap-4">
          <Rule title="Give the query, not its parts">QueryState reads a query (or several) by its shape. No isPending, error and hasData copied out of it, no {'{data && …}'} inside, no opacity-60 written around an earlier answer.</Rule>
          <Rule title="Say an error once">How a refusal reads (a conflict, a right the person lacks) is written once, IoitiProvider&apos;s describeError, and every failure the package shows says it so.</Rule>
          <Rule title="Every action says how it went">Pending on its button, done in a toast, failed in a toast or where it was asked: never silent.</Rule>
          <Rule title="Say when it stops">A page that asks again, or that a stream feeds, says when no answer comes: a figure that may no longer be true does not look as if it were.</Rule>
          <Rule title="What the reader chose is in the address">A tab, a range of days, a table&apos;s search and page: read from the address, written back, no copy to keep in step.</Rule>
        </ul>
      </Panel>
    </>
  )
}
