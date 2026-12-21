import { useQuery } from '@tanstack/react-query'
import {
  Badge,
  Button,
  Columns,
  ConfirmAction,
  DescriptionList,
  NotFoundState,
  PageHeader,
  Panel,
  QueryState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  useFormat,
} from 'ioiti-ui'
import { useAction } from 'ioiti-ui/react-query'
import { useState } from 'react'
import { useParams } from 'react-router'

import { cancelOrder, getOrder, isNotFound } from '../samples/server'

// One record at its own address (/patterns/list/2026-0142, under the list in the menu, which the trail says of
// itself): its name in the title once it is known, a 404 said as such, and an action confirmed with a gesture, its failure said in the dialog.

const LIST = { label: 'List page', href: '/patterns/list' }
const STATUS = { open: 'Open', late: 'Late', sent: 'Sent', cancelled: 'Cancelled' } as const
const TONE = { open: 'neutral', late: 'danger', sent: 'success', cancelled: 'neutral' } as const

export function RecordPattern() {
  // This page's address names no order: the newest is shown.
  const { id = '2026-0164' } = useParams()
  const { formatMoney } = useFormat()
  const [confirming, setConfirming] = useState(false)
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id) })
  const cancel = useAction({
    mutationFn: () => cancelOrder(id),
    // Read again before it is done: the page, and the list it is in.
    invalidates: [['order', id], ['orders']],
    success: { title: `Order ${id} cancelled` },
    // Said in the dialog, where it was asked.
    failure: 'inline',
    onSuccess: () => setConfirming(false),
  })

  if (isNotFound(order.error)) {
    return <NotFoundState title={`No order ${id}`} description="It was never placed, or its number is mistyped." home={LIST} />
  }
  // A sent order may be asked too: the server refuses it, and the dialog says why.
  const cancellable = order.data !== undefined && order.data.status !== 'cancelled'
  return (
    <>
      <PageHeader
        title={order.data ? `Order ${order.data.id}` : 'Order'}
        description={order.data ? `Placed by ${order.data.customer} on ${order.data.day}.` : undefined}
        actions={
          cancellable && (
            <Button variant="outline" onClick={() => setConfirming(true)}>
              Cancel the order
            </Button>
          )
        }
      />
      <QueryState query={order} skeleton={<Skeleton className="h-64 w-full rounded-2xl" />}>
        {(shown) => (
          <Columns layout="main-side">
            <Panel title="Lines" density="compact">
              <Table aria-label="Lines of the order">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Product</TableHeaderCell>
                    <TableHeaderCell numeric>Quantity</TableHeaderCell>
                    <TableHeaderCell numeric>Price</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {shown.lines.map((line) => (
                    <TableRow key={line.product}>
                      <TableCell>{line.product}</TableCell>
                      <TableCell numeric>{line.quantity}</TableCell>
                      <TableCell numeric>{formatMoney(line.price, 'EUR')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
            <Panel title="At a glance">
              <DescriptionList
                items={[
                  { term: 'Status', details: <Badge tone={TONE[shown.status]}>{STATUS[shown.status]}</Badge> },
                  { term: 'Customer', details: shown.customer },
                  { term: 'Amount', details: formatMoney(shown.amount, 'EUR') },
                ]}
              />
            </Panel>
          </Columns>
        )}
      </QueryState>
      <ConfirmAction
        open={confirming}
        onOpenChange={setConfirming}
        onClose={() => cancel.reset()}
        title="Cancel this order"
        description={`Order ${id} is cancelled and its customer told. A sent order cannot be: it is returned.`}
        confirmLabel="Slide to cancel"
        doneLabel="Cancelled"
        pending={cancel.isPending}
        error={cancel.error}
        onConfirm={() => cancel.mutate()}
      />
    </>
  )
}
