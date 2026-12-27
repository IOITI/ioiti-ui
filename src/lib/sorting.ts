// A list put in order by hand (src/components/SortableList.tsx): where the item in the hand would go, and where the others
// stand meanwhile. Pure.

/** Where an item stands in its list, in pixels from its top. */
export interface Standing {
  top: number
  height: number
}

/** *items*, with the one at *from* put at *to*. */
export function movedTo<Item>(items: readonly Item[], from: number, to: number): Item[] {
  const moved = [...items]
  moved.splice(to, 0, ...moved.splice(from, 1))
  return moved
}

/**
 * The place, in the list as it is *now*, of the one at *to* in the *order* the hand leaves, for `movedTo`: beside what it was
 * put beside. The list may have changed while it was held: one of the others gone, or come. By their keys.
 */
export function placeIn(now: readonly string[], order: readonly string[], to: number): number {
  const others = now.filter((key) => key !== order[to])
  const before = order.slice(0, to).findLast((key) => others.includes(key))
  if (before !== undefined) return others.indexOf(before) + 1
  const after = order.slice(to + 1).find((key) => others.includes(key))
  return after === undefined ? now.indexOf(order[to]) : others.indexOf(after)
}

/** How far the others move for the room the one at *held* takes: its height, and what is between two items. */
export function roomOf(items: readonly Standing[], held: number): number {
  const between = items.length > 1 ? items[1].top - items[0].top - items[0].height : 0
  return items[held].height + between
}

/**
 * The place of the one at *held*, drawn at *top*: after each it has gone past the middle of. The same line both ways, so
 * that two of any height never change places back and forth under a still hand.
 */
export function placeAt(items: readonly Standing[], held: number, top: number): number {
  const room = roomOf(items, held)
  return items.filter((item, index) => index !== held && top > item.top - (index > held ? room : 0) + item.height / 2).length
}

/** How far each of the others is from its place while the one at *held* would go to *to*. */
export function shiftOf(index: number, held: number, to: number, room: number): number {
  if (index > held && index <= to) return -room
  if (index < held && index >= to) return room
  return 0
}
