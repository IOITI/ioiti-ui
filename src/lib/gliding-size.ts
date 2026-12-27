// A box that glides from the size it was drawn at to the one what it now holds gives it (`easeSoft`), where it jumped. Its
// size stays the browser's own: read once, moved to by an animation of the browser's, of which nothing is left at its end.
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

type Side = 'width' | 'height'

/** On a box while its size glides, for what it holds to fill it, or to be cut at its edge, meanwhile. */
export const GLIDING_ATTRIBUTE = 'data-gliding'

const GLIDE = timing(motionTransitions.easeSoft)

/** The most boxes that glide together: past them, a page that changes everywhere, no eye follows one of them. */
const TOGETHER = 12

/** How wide, or how high, a box is drawn, on its way or at rest, whatever scale a layer around it is at. */
export const sizeOf = (box: HTMLElement, side: Side): number => Number.parseFloat(getComputedStyle(box)[side])

/** How a glide is made, beside its box, its side and where it starts. */
export interface GlideOptions {
  /** How long it stays at the size it had, in milliseconds. */
  delay?: number
  /** For a height: what stands at the box's foot (a dialog's buttons), which goes with its edge rather than being cut by it. */
  foot?: HTMLElement | null
  /** For a height: the least it was given for a moment, to read what it holds (a field made one line high). */
  least?: number
  /** For a height that gets less: what puts the views around it back where they were (`viewsAround`), to come up with its edge. */
  views?: (less: number) => void
}

const gliding = new WeakMap<HTMLElement, { moves: Animation[]; side: Side; to: number }>()
const waiting = new Map<HTMLElement, GlideOptions & { side: Side; from: number }>()
const told = new Set<(less: number) => void>()

/**
 * Tells *back* by how much boxes were measured lower than they were, in all, those that glide being at the height they had
 * again; gives what stops it. A box is at its new height to be measured, and the browser moves a view that ended lower up with
 * it, by no more than that: not the reader's doing.
 */
export function onMeasured(back: (less: number) => void): () => void {
  told.add(back)
  return () => void told.delete(back)
}

/**
 * Whether the browser may have taken *frame*'s view up as boxes were measured *less* lower: it is at the foot there was then, or
 * below. Further up, it is the reader's own scroll, or the page's, which the browser tells of in a moment.
 */
export const isTakenUp = (frame: Element, less: number): boolean => frame.scrollTop >= frame.scrollHeight - frame.clientHeight - less - 1

/**
 * Reads how far down the views around *box* are, before the page is shorter for a moment; gives what puts back there those that
 * went up with it, *less* lower at most, or nothing where none is scrolled. At its foot, a view goes up at once, and stays there.
 */
export function viewsAround(box: HTMLElement): ((less?: number) => void) | undefined {
  const views: [Element, number][] = []
  for (let frame = box.parentElement; frame; frame = frame.parentElement) {
    if (frame.scrollTop > 0) views.push([frame, frame.scrollTop])
  }
  if (views.length === 0) return undefined
  return (less = Infinity) => {
    for (const [frame, top] of views) if (frame.scrollTop < top && isTakenUp(frame, less)) frame.scrollTop = top
  }
}

/** Leaves a box at the size it has: its glide ended before its time. */
export function endGlide(box: HTMLElement): void {
  for (const move of gliding.get(box)?.moves ?? []) move.cancel()
  gliding.delete(box)
  box.removeAttribute(GLIDING_ATTRIBUTE)
}

/** Glides together the boxes that one change of the page has changed: every size read before any of them moves, in one layout. */
function start(): void {
  const boxes = [...waiting].filter(([box]) => box.isConnected && typeof box.animate === 'function')
  waiting.clear()
  for (const [box] of boxes) endGlide(box)
  const still = boxes.length > TOGETHER || document.hidden || isMotionReduced()
  if (still && told.size === 0) return
  const sizes = boxes.map(([box, { side }]) => sizeOf(box, side))
  let less = 0
  boxes.forEach(([box, { side, from, delay = 0, foot, least = Infinity }], index) => {
    const to = sizes[index]
    if (side === 'height') less += Math.max(0, from - Math.min(to, least)) || 0
    if (still || !(Math.abs(to - from) >= 1)) return
    const how: KeyframeAnimationOptions = { ...GLIDE, delay, fill: 'backwards' }
    const glide = box.animate([{ [side]: `${from}px` }, { [side]: `${to}px` }], how)
    // By its place in the page (`top`), as the height is: a `translate`, drawn apart, would be a frame ahead of the edge.
    const withIt = foot?.animate([{ top: `${from - to}px` }, { top: '0px' }], how)
    gliding.set(box, { moves: withIt ? [glide, withIt] : [glide], side, to })
    box.setAttribute(GLIDING_ATTRIBUTE, '')
    glide.onfinish = () => endGlide(box)
  })
  if (less < 1) return
  if (!still) for (const [, { views }] of boxes) views?.(less)
  for (const back of told) back(less)
}

/**
 * How much higher *layer* will be, or lower (less than 0), once what glides in it is at its height: a layer placed by its
 * height goes at once where it will rest, not half-way through.
 */
export function heightToCome(layer: HTMLElement): number {
  let more = 0
  for (const box of layer.querySelectorAll<HTMLElement>(`[${GLIDING_ATTRIBUTE}]`)) {
    const glide = gliding.get(box)
    if (glide?.side === 'height') more += glide.to - sizeOf(box, 'height')
  }
  return more
}

/** Glides a box, just changed, from the size it had (`sizeOf`, read before the change) to the one it has now. */
export function glideSize(box: HTMLElement, side: Side, from: number, options: GlideOptions = {}): void {
  if (waiting.size === 0) queueMicrotask(start)
  waiting.set(box, { side, from, ...options })
}
