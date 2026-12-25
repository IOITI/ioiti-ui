// What changes by itself, for the examples that show it: the orders of a shop as they come in and are sent. A page would
// ask its server every few seconds; here each answer is a press of a button, to be seen again at will.
import { useState } from 'react'

import { ORDERS } from './tables'
import type { Order } from './tables'

/** The order that comes after *newest*, made up from the first ones. */
function following(newest: Order): Order {
  const number = Number(newest.id.slice(-4)) + 1
  const model = ORDERS[number % ORDERS.length]
  return { ...model, id: `2026-${String(number).padStart(4, '0')}`, status: 'open', placed: '27 Oct', amount: model.amount + (number % 9) * 15 }
}

/** Orders as a server gives them, the newest first, and its next answers: one more, or one gone, sent meanwhile. */
export function useLiveOrders(first = ORDERS) {
  const [orders, setOrders] = useState(first)
  return {
    orders,
    /** An order comes in. */
    receive: () => setOrders((before) => [following(before[0]), ...before]),
    /** The order at this place is sent: the server gives it no more. */
    send: (at: number) => setOrders((before) => before.filter((_, index) => index !== at)),
  }
}
