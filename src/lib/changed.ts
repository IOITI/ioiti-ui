import { useState } from 'react'

/** Whether *value* is another than the first one drawn, from then on: what comes then is drawn coming, not what was there. */
export function useChanged(value: unknown): boolean {
  const [first, setFirst] = useState({ value, changed: false })
  if (!first.changed && !Object.is(first.value, value)) setFirst({ value, changed: true })
  return first.changed
}
