// What changes by itself, for the examples that show it: the orders of a shop as they come in and are sent. A page would
// ask its server every few seconds; here each answer is a press of a button, to be seen again at will.
import type { QueryLike } from 'ioiti-ui'
import { useEffect, useState } from 'react'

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

/** What a shop's server says of its day. */
export interface ShopDay {
  orders: number
  revenue: number
  /** Against the same hour of yesterday, in per cent. */
  change: number
  /** Orders waiting to be packed. */
  waiting: number
}

const dayAt = (step: number): ShopDay => ({
  orders: 214 + step,
  revenue: 18_240.5 + step * 38.4,
  change: 6.5 + ((step * 7) % 5) / 10,
  waiting: 12 + ((step * 5) % 7),
})

/**
 * A shop's day asked again every *every* milliseconds, as TanStack Query gives it
 * (`useQuery({ queryKey: ['day'], queryFn, refetchInterval: every })`), and its server stopped, or started again.
 */
export function useShopDay(every: number) {
  const [answers, setAnswers] = useState(true)
  const [last, setLast] = useState(() => ({ step: 0, at: Date.now() }))
  useEffect(() => {
    if (!answers) return
    const ask = () => setLast(({ step }) => ({ step: step + 1, at: Date.now() }))
    const timer = setInterval(ask, every)
    return () => clearInterval(timer)
  }, [answers, every])
  const query: QueryLike<ShopDay> = { isPending: false, error: null, data: dayAt(last.step), dataUpdatedAt: last.at }
  return {
    query,
    answers,
    /** Stops the server, or starts it again: it answers at once then. */
    toggle: () => {
      if (!answers) setLast(({ step }) => ({ step: step + 1, at: Date.now() }))
      setAnswers(!answers)
    },
  }
}

/** What useMutation (or useAction) gives, its server's answer made up: isPending, then isSuccess until the next one. */
export function useAnswer(onSuccess?: () => void) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success'>('idle')
  const mutate = () => {
    setStatus('pending')
    window.setTimeout(() => {
      setStatus('success')
      onSuccess?.()
    }, 900)
  }
  return { mutate, isPending: status === 'pending', isSuccess: status === 'success' }
}
