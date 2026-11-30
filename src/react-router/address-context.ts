import { createContext } from 'react'

/**
 * The address a change was written from, and what the changes made in the same moment made of it, until the address
 * moved: a second change in the same moment starts from the first's, and neither is lost. React Router's own
 * `setSearchParams` starts each from the address of its render, and the first is lost.
 */
export interface PendingAddress {
  from: string
  params: URLSearchParams
}

/** Where the changes on their way are held: read by the next change, written by each. */
export interface PendingAddressHolder {
  read: () => PendingAddress | null
  write: (pending: PendingAddress) => void
}

export function createPendingAddress(): PendingAddressHolder {
  let held: PendingAddress | null = null
  return {
    read: () => held,
    write: (pending) => {
      held = pending
    },
  }
}

/** Held by RouterRoot for every hook of the address under it, so that changes made by two of them both land. */
export const PendingAddressContext = createContext<PendingAddressHolder | null>(null)
