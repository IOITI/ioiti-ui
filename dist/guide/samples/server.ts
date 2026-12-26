// A shop's server, made up, for the pages of the patterns: it pages, searches, sorts and filters its orders as an API
// would, answers after a moment, says 404 for an order it does not have and 409 for one it will not cancel, and one of
// its services never answers. In memory: a cancelled order stays cancelled until the page is loaded again.
import { toIsoDay } from 'ioiti-ui'

export interface ShopOrder {
  id: string
  customer: string
  status: 'open' | 'sent' | 'late' | 'cancelled'
  amount: number
  /** The day it was placed, `2026-10-31`. */
  day: string
  lines: { product: string; quantity: number; price: number }[]
}

/** A refusal of the server: its status (404, 409) and what it says. */
export class ServerError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Whether a server said it has no such thing. */
export const isNotFound = (error: unknown) => error instanceof ServerError && error.status === 404

const CUSTOMERS = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark', 'Wayne', 'Wonka', 'Tyrell', 'Soylent']
const PRODUCTS = ['Desk lamp', 'Notebook', 'Fountain pen', 'Paper, 500 sheets', 'Stapler', 'Monitor arm']
const STATUSES: ShopOrder['status'][] = ['open', 'sent', 'sent', 'late', 'sent', 'open']

const today = new Date()
const ORDERS: ShopOrder[] = Array.from({ length: 64 }, (_, index) => {
  const placed = new Date(today)
  placed.setDate(today.getDate() - Math.floor(index * 1.6))
  const lines = Array.from({ length: 1 + (index % 3) }, (__, line) => ({
    product: PRODUCTS[(index + line) % PRODUCTS.length]!,
    quantity: 1 + ((index * 7 + line) % 4),
    price: [12.5, 48, 310, 6.9, 22, 89][(index + line * 2) % 6]!,
  }))
  return {
    id: `2026-${String(164 - index).padStart(4, '0')}`,
    customer: CUSTOMERS[index % CUSTOMERS.length]!,
    status: STATUSES[index % STATUSES.length]!,
    amount: Math.round(lines.reduce((sum, line) => sum + line.quantity * line.price, 0) * 100) / 100,
    day: toIsoDay(placed),
    lines,
  }
})

/** The moment a server takes to answer. */
const wait = (ms = 350) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** What a list of orders is asked by. */
export interface OrdersAsked {
  status?: string
  from?: string | null
  to?: string | null
  q?: string
  sort?: { column: string; direction: 'asc' | 'desc' } | null
  offset: number
  limit: number
}

/** A page of the orders: those its status, its days and its search leave, sorted, and how many there are of them. */
export async function listOrders({ status, from, to, q = '', sort, offset, limit }: OrdersAsked): Promise<{ items: ShopOrder[]; total: number }> {
  await wait()
  const words = q.trim().toLowerCase()
  const left = ORDERS.filter(
    (order) =>
      (!status || status === 'all' || order.status === status) &&
      (!from || order.day >= from) &&
      (!to || order.day <= to) &&
      (!words || order.id.includes(words) || order.customer.toLowerCase().includes(words)),
  )
  const by = sort?.column as keyof ShopOrder | undefined
  const sorted = by
    ? [...left].sort((a, b) => (sort?.direction === 'asc' ? 1 : -1) * (a[by]! > b[by]! ? 1 : a[by]! < b[by]! ? -1 : 0))
    : left
  return { items: sorted.slice(offset, offset + limit), total: left.length }
}

/** An order, and those placed just after it and just before. */
export interface OrderAndNeighbours extends ShopOrder {
  newer?: string
  older?: string
}

/** One order, with its lines: 404 for one the shop does not have. */
export async function getOrder(id: string): Promise<OrderAndNeighbours> {
  await wait()
  const at = ORDERS.findIndex((each) => each.id === id)
  if (at < 0) throw new ServerError(404, `There is no order ${id}.`)
  return { ...ORDERS[at]!, newer: ORDERS[at - 1]?.id, older: ORDERS[at + 1]?.id }
}

/** Cancels an order: 409 for one that has left the warehouse. */
export async function cancelOrder(id: string): Promise<ShopOrder> {
  await wait(700)
  const order = ORDERS.find((each) => each.id === id)
  if (!order) throw new ServerError(404, `There is no order ${id}.`)
  if (order.status === 'sent') throw new ServerError(409, 'It has left the warehouse: it can be returned, not cancelled.')
  order.status = 'cancelled'
  return order
}

/** The shop's services, and how each is. */
export async function readServices() {
  await wait()
  return [
    { name: 'Website', status: 'ok' as const, detail: 'Answered in 120 ms' },
    { name: 'Payments', status: 'ok' as const, detail: 'Last payment 2 minutes ago' },
    { name: 'Mail', status: 'warning' as const, detail: '12 waiting to be sent' },
  ]
}

/** What waits in each queue. */
export async function readQueues() {
  await wait(500)
  return [
    { name: 'Invoices', waiting: 3, oldest: '12 s' },
    { name: 'Shipping labels', waiting: 0, oldest: '—' },
    { name: 'Refunds', waiting: 1, oldest: '4 min' },
  ]
}

/** The carrier's service: it never answers (a panel's failure, said in its place). */
export async function readCarrier(): Promise<{ parcels: number }> {
  await wait(600)
  throw new ServerError(503, 'The carrier’s service did not answer.')
}

/** The visits of the shop, an hour a point, over the last hours. */
export async function readVisits(hours: number): Promise<{ t: Date; visits: number }[]> {
  await wait()
  const now = new Date()
  now.setMinutes(0, 0, 0)
  return Array.from({ length: hours }, (_, index) => {
    const t = new Date(now.getTime() - (hours - 1 - index) * 3_600_000)
    const hour = t.getHours()
    const day = 40 + 120 * Math.max(0, Math.sin(((hour - 6) / 24) * Math.PI * 2))
    return { t, visits: Math.round(day + ((index * 37) % 23)) }
  })
}
