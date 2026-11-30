// The application's server, made up: it answers after a moment, as one would, and keeps what it is told in memory.
// Replace it with the application's own calls (fetch), keeping their shapes: a page of rows and how many there are,
// one row or a 404, an action or its refusal.
import { ITEMS } from './data'
import type { Item } from './data'

/** What a server refused: its status (404, 409) and what it said. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Whether a server said it has no such thing. */
export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404

const items = ITEMS.map((item) => ({ ...item }))
const wait = (ms = 300) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** What a list of items is asked by: its search, its sort, its page. */
export interface ItemsAsked {
  search: string
  sort: { column: string; direction: 'asc' | 'desc' } | null
  offset: number
  limit: number
}

/** A page of the items its search leaves, sorted, and how many there are of them. */
export async function listItems({ search, sort, offset, limit }: ItemsAsked): Promise<{ items: Item[]; total: number }> {
  await wait()
  const words = search.trim().toLowerCase()
  const found = items.filter((item) => `${item.id} ${item.name} ${item.owner}`.toLowerCase().includes(words))
  const by = sort?.column as keyof Item | undefined
  const sorted = by ? [...found].sort((a, b) => (sort?.direction === 'asc' ? 1 : -1) * (a[by] > b[by] ? 1 : a[by] < b[by] ? -1 : 0)) : found
  return { items: sorted.slice(offset, offset + limit), total: found.length }
}

/** One item: a 404 for one there is not. */
export async function getItem(id: string): Promise<Item> {
  await wait()
  const item = items.find((each) => each.id === id)
  if (!item) throw new ApiError(404, `There is no item ${id}.`)
  return item
}

/** Marks an item done: a 409 for one that is done already. */
export async function markDone(id: string): Promise<Item> {
  await wait(500)
  const item = items.find((each) => each.id === id)
  if (!item) throw new ApiError(404, `There is no item ${id}.`)
  if (item.status === 'done') throw new ApiError(409, 'It is done already.')
  item.status = 'done'
  return item
}
