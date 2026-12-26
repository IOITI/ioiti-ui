// A list that gains or loses items: what stays glides to its new place, what comes fades in there, what is gone fades where
// it was. The page has the list as it is now from the first moment: what is gone is only drawn for a while longer, out of
// the list, out of reach and out of what a form sends. By the browser's own animations, of which nothing is left at their
// end; there is none in a test, where the list is simply as it is. Drawn by Room (src/components/Room.tsx).
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const GLIDES = timing(motionTransitions.easeSoft)
const GOES = timing(motionTransitions.easeExit)

/** The longest list whose items move: past it, as when most of a list is new, the change is drawn at once. */
export const ROOM_FOR = 40
/** The most items that come together and are seen to: more is another list. */
const TOGETHER = 6

/** Where an item stands, from the corner of the frame its list is in, and how large it is. */
export interface Spot {
  x: number
  y: number
  width: number
  height: number
}

/** Where each item of *list* stands in *frame*, a positioned element; how it is drawn meanwhile, on a glide, is not counted. */
export function spotsIn(frame: HTMLElement, list: HTMLElement): Map<HTMLElement, Spot> {
  const spots = new Map<HTMLElement, Spot>()
  if (list.children.length > ROOM_FOR) return spots
  const [left, top] = list.offsetParent === frame ? [list.offsetLeft, list.offsetTop] : [0, 0]
  for (const item of list.children) {
    if (!(item instanceof HTMLElement)) continue
    const inList = item.offsetParent === list
    spots.set(item, { x: item.offsetLeft + (inList ? left : 0), y: item.offsetTop + (inList ? top : 0), width: item.offsetWidth, height: item.offsetHeight })
  }
  return spots
}

/** Draws *item*, taken out of the page, where it was in *frame*, and lets it fade: a picture, that no one can reach or read. */
function fadeAway(frame: HTMLElement, item: HTMLElement, { x, y, width, height }: Spot): void {
  for (const named of [item, ...item.querySelectorAll('[id], [name]')]) {
    named.removeAttribute('id')
    named.removeAttribute('name')
  }
  item.setAttribute('aria-hidden', 'true')
  item.inert = true
  item.dataset.gone = ''
  Object.assign(item.style, { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, margin: '0', pointerEvents: 'none' })
  frame.append(item)
  item.animate([{ opacity: getComputedStyle(item).opacity }, { opacity: 0 }], { ...GOES, fill: 'forwards' }).onfinish = () => item.remove()
}

/** Moves the items of *list*, just changed, from where they stood *before* (`spotsIn`, read before the change). */
export function makeRoom(frame: HTMLElement, list: HTMLElement, before: Map<HTMLElement, Spot>): void {
  if (document.hidden || typeof list.animate !== 'function') return
  const now = spotsIn(frame, list)
  const came = [...now.keys()].filter((item) => !before.has(item))
  const gone = [...before.keys()].filter((item) => !item.isConnected)
  if (list.children.length > ROOM_FOR || came.length > TOGETHER || (gone.length > TOGETHER && now.size > 0)) return
  for (const item of came) item.animate([{ opacity: 0 }, { opacity: getComputedStyle(item).opacity }], GLIDES)
  // Where motion is reduced, what stays is in its new place at once: what is gone would be drawn over it.
  if (isMotionReduced()) return
  for (const [item, { x, y }] of now) {
    const was = before.get(item)
    if (!was || Math.abs(was.x - x) + Math.abs(was.y - y) < 1) continue
    // Added to a glide under way: an item moved again goes on from where it is seen.
    item.animate([{ transform: `translate(${was.x - x}px, ${was.y - y}px)` }, { transform: 'translate(0, 0)' }], { ...GLIDES, composite: 'add' })
  }
  for (const item of gone.slice(0, ROOM_FOR)) fadeAway(frame, item, before.get(item)!)
}
