// A toast pushed away by hand: whether it was, and which way it goes. Drawn by Swept (src/components/Swept.tsx).

/** How far a toast is pushed, in pixels, for it to go. */
const FAR = 72
/** Or how fast, in pixels a second, once it has gone a little way. */
const FAST = 500
const A_LITTLE = 12

export interface Push {
  offset: { x: number; y: number }
  velocity: { x: number; y: number }
}

/** Which way a toast let go of goes on: a side, or the edge it came from; `null` where it comes back. */
export function sweptTo({ offset, velocity }: Push, edge: 'top' | 'bottom'): 'left' | 'right' | 'top' | 'bottom' | null {
  const away = edge === 'top' ? -1 : 1
  const goes = (far: number, fast: number) => far > FAR || (far > A_LITTLE && fast > FAST)
  if (Math.abs(offset.x) >= Math.abs(offset.y)) {
    const side = Math.sign(offset.x)
    return goes(Math.abs(offset.x), velocity.x * side) ? (side < 0 ? 'left' : 'right') : null
  }
  return goes(offset.y * away, velocity.y * away) ? edge : null
}
