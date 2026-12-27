// One hint after another: as the pointer or the keys go along a row of buttons, the next one is there at once, from where the
// one before it was, rather than each waiting for its time and fading over the other. Each keeps its own layer, its words and
// its Escape: they only know which of them is open, a kind apart from another (a hint in a preview takes nothing from it).
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

/** A layer among those of its kind. */
export interface Passed {
  /** What it draws, once it does. */
  box: () => HTMLElement | null
  /** Closes it. */
  close: () => void
}

/** How long after the last one closed the next one still opens without its delay, in milliseconds. */
const WARM = 300

/** How long after it closed the next one still comes from where it was: the focus leaves one before it is on the other. */
const HANDED = 60

/** Further than this, in pixels, it is no neighbour: it opens where it is. */
const NEIGHBOUR = 320

export interface Passing {
  /** Whether one is open, or was a moment ago: the next one opens without its delay. */
  warm: () => boolean
  /** *layer* waits for its delay, to open. */
  awaited: (layer: Passed) => void
  /** *layer* opens beside *trigger*: the one open goes at once, and where it was is given, for *layer* to come from there. */
  open: (layer: Passed, trigger: DOMRect | undefined) => DOMRect | null
  /** *layer* has closed. */
  closed: (layer: Passed) => void
  /** *layer* is no more: it leaves nothing to go on from. */
  forget: (layer: Passed) => void
  /** What they stand beside goes elsewhere by itself (a panel made large): the one open closes, the one awaited too. */
  leave: () => void
}

export function passing(): Passing {
  let last: { layer: Passed; at: number | null } | null = null
  let next: Passed | null = null
  return {
    warm: () => last !== null && (last.at === null || performance.now() - last.at < WARM),
    awaited(layer) {
      next = layer
    },
    open(layer, trigger) {
      const before = last
      last = { layer, at: null }
      next = null
      if (!before || before.layer === layer) return null
      const box = before.layer.box()
      const from = box?.isConnected ? box.getBoundingClientRect() : null
      const handed = before.at === null || performance.now() - before.at < HANDED
      if (before.at === null) before.layer.close()
      if (!handed || !box || !from || !trigger) return null
      const [x, y] = [from.x + from.width / 2 - trigger.x - trigger.width / 2, from.y + from.height / 2 - trigger.y - trigger.height / 2]
      if (Math.hypot(x, y) > NEIGHBOUR) return null
      // Out of sight as the other takes its place: two in one would be neither's.
      box.style.visibility = 'hidden'
      return from
    },
    closed(layer) {
      if (last?.layer === layer && last.at === null) last.at = performance.now()
    },
    forget(layer) {
      if (last?.layer === layer) last = null
      if (next === layer) next = null
    },
    leave() {
      const [open, coming] = [last, next]
      last = next = null
      if (open?.at === null) open.layer.close()
      coming?.close()
    },
  }
}

/** The hints, and the previews of links. */
export const hints = passing()
export const previews = passing()

const COMES = timing(motionTransitions.easeSoft)

/** Moves *box*, just placed, from where the one before it was to its own place. */
export function comeFrom(box: HTMLElement, from: DOMRect): void {
  if (isMotionReduced() || typeof box.animate !== 'function') return
  const to = box.getBoundingClientRect()
  // By their middles: one is wider than the other.
  const [x, y] = [from.x + from.width / 2 - to.x - to.width / 2, from.y + from.height / 2 - to.y - to.height / 2]
  box.animate([{ translate: `${x}px ${y}px` }, { translate: '0px 0px' }], COMES)
}
