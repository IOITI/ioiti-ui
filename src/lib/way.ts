import { useState } from 'react'

/** The side what is shown is on, beside what it replaces: after it (1), before it (-1), neither (0). */
export type Way = -1 | 0 | 1

/** Which way one goes to *of* from the one shown before it, in *order*: neither at first, nor from or to one it does not hold. */
export function useWay<T>(of: T, order: readonly T[]): Way {
  const [last, setLast] = useState<{ of: T; way: Way }>({ of, way: 0 })
  if (Object.is(last.of, of)) return last.way
  const from = order.indexOf(last.of)
  const to = order.indexOf(of)
  const way: Way = from === -1 || to === -1 ? 0 : to > from ? 1 : -1
  setLast({ of, way })
  return way
}
