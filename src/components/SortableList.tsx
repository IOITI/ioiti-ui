import { GripVertical } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'

import { announce } from '../lib/announce.js'
import { useControllableState } from '../lib/controllable.js'
import { scrollerOf } from '../lib/follow-end.js'
import { leaveWords } from '../lib/leave-words.js'
import { isMotionReduced } from '../lib/motion.js'
import { timing } from '../lib/motion-timing.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { movedTo, placeAt, placeIn, roomOf, shiftOf } from '../lib/sorting.js'
import type { Standing } from '../lib/sorting.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'
import { RoomItems } from './Room.js'

/** The props of `SortableList`. */
export interface SortableListProps<Item> {
  /** The items, in their order. */
  value?: readonly Item[]
  /** The items it starts with, the order left to it. */
  defaultValue?: readonly Item[]
  /** Told of the items in their new order, once one is let go of or moved by a key. */
  onChange?: (items: Item[]) => void
  /** An item's key: its id, never its place. */
  getKey: (item: Item) => string
  /** An item's name, its grip's for a screen reader ("Move Orders"), and what is said once it moved: its key by default. */
  getName?: (item: Item) => string
  /** What is put in order ("Columns of the table"): the list's name for a screen reader. */
  label: string
  /** What an item shows, beside its grip. */
  children: (item: Item, index: number) => ReactNode
  /** Sends the items' keys with a form, in their order, each under this name. */
  name?: string
  /** Nothing can be moved. */
  disabled?: boolean
  /** Added to the list. */
  className?: string
  /** Added to each item. */
  itemClassName?: string
}

const GLIDES = timing(motionTransitions.easeSoft)
/** How far the pointer goes, in pixels, for a press on the grip to be a drag. */
const DRAGGED = 3
/** How near an edge of what scrolls, in pixels, the hand makes it scroll; and how fast at the edge, a frame. */
const NEAR_EDGE = 48
const FASTEST = 14

/** What is in the hand. */
interface Hand {
  pointer: number
  key: string
  from: number
  to: number
  /** Where the pointer is on the window, and how far under the item's top it took it. */
  y: number
  grab: number
  startY: number
  begun: boolean
  /** The items as they stood when it was taken, and their keys. */
  items: HTMLElement[]
  keys: string[]
  standing: Standing[]
  frame?: number
}

const itemsOf = (list: HTMLElement) => [...list.children].filter((item): item is HTMLElement => item instanceof HTMLElement && !item.hasAttribute('data-gone'))

const topOf = (item: HTMLElement) => item.getBoundingClientRect().top

/** Lets *item* glide to where it is from *was*, its former top in the window. */
function settle(item: HTMLElement, was: number): void {
  const from = was - topOf(item)
  if (Math.abs(from) < 1 || isMotionReduced() || typeof item.animate !== 'function') return
  item.animate([{ transform: `translateY(${from}px)` }, { transform: 'translateY(0)' }], GLIDES)
}

/**
 * A list put in order by hand: each item is dragged by its grip, the others making it room, or moved by the keys. The new
 * order is given once the item is let go of; Escape puts it back. A finger scrolls the page everywhere but on the grip.
 */
export function SortableList<Item>({
  value,
  defaultValue = [],
  onChange,
  getKey,
  getName = getKey,
  label,
  children,
  name,
  disabled = false,
  className,
  itemClassName,
}: SortableListProps<Item>) {
  const words = useMessages().layout
  const how = useId()
  const [items, setItems] = useControllableState<readonly Item[], []>(value, defaultValue, onChange as ((items: readonly Item[]) => void) | undefined)
  const list = useRef<HTMLOListElement>(null)
  const hand = useRef<Hand | null>(null)
  const [held, setHeld] = useState<string | null>(null)
  // Its order just let go of: every item is already where it goes.
  const [placed, setPlaced] = useState(false)

  const say = (item: Item, place: number) => announce(words.itemMoved({ name: getName(item), place: place + 1, count: items.length }))

  /** Draws the item under the hand, and the others where its room leaves them. */
  const draw = () => {
    const now = hand.current
    if (!now || !list.current) return
    const { standing, items: all, from } = now
    const last = standing[standing.length - 1]
    const bottom = last.top + last.height - standing[from].height
    const top = Math.min(bottom, Math.max(0, now.y - now.grab - list.current.getBoundingClientRect().top))
    all[from].style.transform = `translateY(${top - standing[from].top}px)`
    const to = placeAt(standing, from, top)
    if (to === now.to) return
    const room = roomOf(standing, from)
    all.forEach((item, index) => {
      if (index === from) return
      const shift = shiftOf(index, from, to, room)
      if (shift === shiftOf(index, from, now.to, room)) return
      const was = topOf(item)
      for (const glide of item.getAnimations?.() ?? []) glide.cancel()
      item.style.transform = shift ? `translateY(${shift}px)` : ''
      const start = was - topOf(item)
      if (!isMotionReduced() && typeof item.animate === 'function')
        item.animate([{ transform: `translateY(${shift + start}px)` }, { transform: `translateY(${shift}px)` }], GLIDES)
    })
    now.to = to
  }

  const letGo = (keep: boolean) => {
    const now = hand.current
    if (!now) return
    hand.current = null
    if (now.frame !== undefined) cancelAnimationFrame(now.frame)
    if (!now.begun) return
    const { items: all, from, to } = now
    const tops = all.map(topOf)
    // The list may be another by now, as when it is read again: the one in the hand moves, wherever it is in it.
    const keys = items.map(getKey)
    const at = keys.indexOf(now.key)
    const place = placeIn(keys, movedTo(now.keys, from, to), to)
    const moved = keep && to !== from && at !== -1 && place !== at
    flushSync(() => {
      setHeld(null)
      setPlaced(true)
      if (moved) setItems(movedTo(items, at, place))
    })
    for (const item of all) {
      for (const glide of item.getAnimations?.() ?? []) glide.cancel()
      item.style.transform = ''
    }
    // From where each is seen to where it is now: the one let go of from the hand.
    all.forEach((item, index) => settle(item, tops[index]))
    setPlaced(false)
    if (moved) say(items[at], place)
  }

  // Heard on the page: the hand goes out of the grip, and the page may scroll under it.
  const latest = useRef({ draw, letGo })
  useEffect(() => {
    latest.current = { draw, letGo }
  })
  useEffect(() => {
    /** Scrolls what the list is in, while the hand is near one of its edges. */
    const scrollOn = () => {
      const now = hand.current
      if (!now || !list.current) return
      const frame = scrollerOf(list.current)
      const whole = frame === document.scrollingElement || frame === document.documentElement
      const box = whole ? { top: 0, bottom: window.innerHeight } : frame.getBoundingClientRect()
      const near = (distance: number) => Math.min(1, Math.max(0, 1 - distance / NEAR_EDGE)) * FASTEST
      const by = near(box.bottom - now.y) - near(now.y - box.top)
      if (by !== 0) {
        const was = frame.scrollTop
        frame.scrollTop += by
        if (frame.scrollTop !== was) latest.current.draw()
      }
      now.frame = requestAnimationFrame(scrollOn)
    }
    const onMove = (event: globalThis.PointerEvent) => {
      const now = hand.current
      if (!now || event.pointerId !== now.pointer) return
      now.y = event.clientY
      if (!now.begun) {
        if (Math.abs(now.y - now.startY) < DRAGGED) return
        now.begun = true
        setHeld(now.key)
        now.frame = requestAnimationFrame(scrollOn)
      }
      latest.current.draw()
    }
    const onUp = (event: globalThis.PointerEvent) => {
      if (event.pointerId === hand.current?.pointer) latest.current.letGo(true)
    }
    const onCancel = (event: globalThis.PointerEvent) => {
      if (event.pointerId === hand.current?.pointer) latest.current.letGo(false)
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || !hand.current?.begun) return
      // The drag's alone: not the dialog's around it.
      event.preventDefault()
      event.stopPropagation()
      latest.current.letGo(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey, true)
      if (hand.current?.frame !== undefined) cancelAnimationFrame(hand.current.frame)
      hand.current = null
    }
  }, [])

  const take = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (event.button !== 0 || !event.isPrimary || !list.current || hand.current) return
    const all = itemsOf(list.current)
    const start = list.current.getBoundingClientRect().top
    leaveWords()
    hand.current = {
      pointer: event.pointerId,
      key: getKey(items[index]),
      from: index,
      to: index,
      y: event.clientY,
      startY: event.clientY,
      grab: event.clientY - topOf(all[index]),
      begun: false,
      items: all,
      keys: items.map(getKey),
      standing: all.map((item) => ({ top: topOf(item) - start, height: item.offsetHeight })),
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1
    const places: Record<string, number> = { ArrowUp: Math.max(0, index - 1), ArrowDown: Math.min(last, index + 1), Home: 0, End: last }
    const to = places[event.key]
    if (to === undefined || hand.current?.begun) return
    event.preventDefault()
    if (to === index) return
    const grip = event.currentTarget
    flushSync(() => setItems(movedTo(items, index, to)))
    // Moved in the page, it lost the focus.
    grip.focus({ preventScroll: true })
    grip.closest('li')?.scrollIntoView?.({ block: 'nearest' })
    say(items[index], to)
  }

  return (
    <>
      <ol ref={list} aria-label={label} className={cn('relative flex flex-col gap-1', className)}>
        <RoomItems list={list} still={placed || held !== null}>
          {items.map((item, index) => {
            const key = getKey(item)
            return (
              <li
                key={key}
                data-held={held === key || undefined}
                className={cn(
                  'flex items-center gap-2 rounded-lg border border-border bg-surface py-1.5 pl-1.5 pr-3 text-sm data-held:z-10 data-held:border-border-hover data-held:shadow-elevated',
                  itemClassName,
                )}
              >
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={words.moveItem(getName(item))}
                  aria-describedby={how}
                  onPointerDown={(event) => take(event, index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cn(
                    'grid size-7 shrink-0 touch-none place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50',
                    held === key ? 'cursor-grabbing' : 'cursor-grab',
                  )}
                >
                  <GripVertical className="size-4" aria-hidden />
                </button>
                <div className="min-w-0 flex-1">{children(item, index)}</div>
                {name && <input type="hidden" name={name} value={key} disabled={disabled} />}
              </li>
            )
          })}
        </RoomItems>
      </ol>
      <span id={how} hidden>
        {words.moveItemHow}
      </span>
    </>
  )
}
