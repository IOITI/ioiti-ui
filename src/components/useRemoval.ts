import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { UndoContext } from './toast-context.js'

/** What a list is told of the removals under way: its `removal`. */
export interface RemovalState {
  /** The keys of what is left out. */
  hidden: ReadonlySet<string>
  /** The key of what came back last: its row is marked as it does. */
  back: string | null
}

/** The options of `useRemoval`. */
export interface RemovalOptions<Item> {
  /**
   * Removes it for good, once its time to be undone is up: what your page did at once until now. Give back its promise
   * (`mutateAsync`), and the item comes back if it fails; what went wrong is yours to say.
   */
  onRemove: (item: Item) => unknown
  /** What was removed, in its toast ("Alert removed"), or how to say it of an item. */
  title: string | ((item: Item) => string)
  /** What it says under its title: that it will be permanent in a few seconds, by default. */
  description?: string
  /** The time to undo it, in milliseconds: 8 s by default. */
  duration?: number
  /** An item's key, the one its row has: its `id` by default. */
  getKey?: (item: Item) => string
}

/** What `useRemoval` gives. */
export interface Removal<Item> extends RemovalState {
  /** Takes an item off the page, and offers to undo it. */
  remove: (item: Item) => void
  /** The items without those being removed: what the list draws. */
  kept: <Row extends Item>(items: readonly Row[]) => Row[]
}

const idOf = (item: unknown) => String((item as { id: unknown }).id)

const without = (keys: ReadonlySet<string>, gone: ReadonlySet<string>) => new Set([...keys].filter((key) => !gone.has(key)))

/**
 * Removes with the time to undo: the item leaves the page at once, a toast offers to undo it, and `onRemove` is called when
 * its time is up, when the toast is closed, or as another item is removed. Undone, it comes back to its place. Draw
 * `kept(items)`, and give `removal={removal}` to the list (`DataTable`, `TableBody`, `LiveList`, `ItemList`): the row alone
 * fades and the others close up. The toast is ToastProvider's: it stays as the page changes. Nothing is removed if the
 * application is closed before.
 */
export function useRemoval<Item>(options: RemovalOptions<Item>): Removal<Item> {
  const offer = useContext(UndoContext)
  if (!offer) throw new Error('useRemoval must be used inside <ToastProvider>')
  const given = useRef(options)
  useEffect(() => {
    given.current = options
  })
  const [{ hidden, back }, setState] = useState<RemovalState>({ hidden: new Set(), back: null })
  // Removed for good: forgotten once the data no longer has them, so that one added again is shown.
  const settled = useRef(new Set<string>())
  const absent = useRef(new Set<string>())
  useEffect(() => {
    if (absent.current.size === 0) return
    const gone = absent.current
    absent.current = new Set()
    for (const key of gone) settled.current.delete(key)
    setState((now) => ({ ...now, hidden: without(now.hidden, gone) }))
  })

  const remove = useCallback(
    (item: Item) => {
      const { title, description, duration = 8000, getKey = idOf } = given.current
      const key = getKey(item)
      const bringBack = () => setState((now) => ({ hidden: without(now.hidden, new Set([key])), back: key }))
      settled.current.delete(key)
      setState((now) => ({ hidden: new Set([...now.hidden, key]), back: null }))
      offer({
        title: typeof title === 'function' ? title(item) : title,
        description,
        duration,
        onUndo: bringBack,
        onEnd: async () => {
          try {
            await given.current.onRemove(item)
          } catch {
            return bringBack()
          }
          settled.current.add(key)
          setState((now) => ({ ...now }))
        },
      })
    },
    [offer],
  )

  return useMemo(() => {
    // The same list for the same items, drawn again: a table given it does not start over.
    const known = new WeakMap<object, unknown[]>()
    const kept = <Row extends Item>(items: readonly Row[]) => {
      const { getKey = idOf } = given.current
      if (hidden.size === 0) return items as Row[]
      const keys = new Set(items.map(getKey))
      for (const key of settled.current) if (hidden.has(key) && !keys.has(key)) absent.current.add(key)
      const left = known.get(items) ?? items.filter((item) => !hidden.has(getKey(item)))
      known.set(items, left)
      return left as Row[]
    }
    return { hidden, back, remove, kept }
  }, [hidden, back, remove])
}
