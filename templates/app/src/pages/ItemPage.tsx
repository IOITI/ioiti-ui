import { useQuery } from '@tanstack/react-query'
import { Button, DescriptionList, NotFoundState, PageHeader, Panel, QueryState, Skeleton, useFormat } from 'ioiti-ui'
import { useAction } from 'ioiti-ui/react-query'
import { useParams } from 'react-router'

import { getItem, isNotFound, markDone } from '../api'
import { STATUS_LABEL } from '../data'

const ITEMS = { label: 'Items', href: '/items' }

/** A record at its address, under Items in the trail (the gallery's Record page): its name once known, a 404, an action. */
export function ItemPage() {
  const { id = '' } = useParams()
  const { formatMoney } = useFormat()
  const item = useQuery({ queryKey: ['item', id], queryFn: () => getItem(id) })
  const done = useAction({
    mutationFn: () => markDone(id),
    // Asked again before it is done: this page, and the list.
    invalidates: [['item', id], ['items']],
    success: { title: `${id} is done` },
    failureTitle: 'Not marked done',
  })

  if (isNotFound(item.error)) {
    return <NotFoundState title={`No item ${id}`} description="It was removed, or its id is mistyped." home={ITEMS} />
  }
  return (
    <>
      <PageHeader
        // None while it is asked for: the name of the row that led here stands in its place.
        title={item.data?.name}
        description={item.data ? `${item.data.id}, last changed on ${item.data.updated}.` : undefined}
        actions={
          item.data &&
          item.data.status !== 'done' && (
            <Button pending={done.isPending} onClick={() => done.mutate()}>
              Mark as done
            </Button>
          )
        }
      />
      <QueryState query={item} skeleton={<Skeleton className="h-40 w-full rounded-2xl" />}>
        {(shown) => (
          <Panel title="At a glance">
            <DescriptionList
              items={[
                { term: 'Status', details: STATUS_LABEL[shown.status] },
                { term: 'Owner', details: shown.owner },
                { term: 'Amount', details: formatMoney(shown.amount, 'EUR') },
              ]}
            />
          </Panel>
        )}
      </QueryState>
    </>
  )
}
