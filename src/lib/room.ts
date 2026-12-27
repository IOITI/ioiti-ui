// A list that gains or loses items: what stays glides to its new place, what comes fades in there, what is gone fades where
// it was, the list gliding to its height. The page has the list as it is now from the first moment: what is gone is only
// drawn for a while longer, out of reach and out of what a form sends. By the browser's own animations, of which nothing is left at their
// end; there is none in a test, where the list is simply as it is. Drawn by Room (src/components/Room.tsx).
import { focusables } from './anchor.js'
import { glideSize, sizeOf, viewsAround } from './gliding-size.js'
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const GLIDES = timing(motionTransitions.easeSoft)
const GOES = timing(motionTransitions.easeExit)

/** The longest list whose items move: past it, as when most of a list is new, the change is drawn at once. */
export const ROOM_FOR = 40
/** On an item that is gone, while it fades. */
const GONE = 'data-gone'

/** The most items that come together and are seen to: more is another list. */
const TOGETHER = 6

/** Where an item stands in its list, and how large it is. */
interface Spot {
  x: number
  y: number
  width: number
  height: number
}

/** How a list stands before it changes: its items, its height, on its way or at rest, the views around it, and what has the focus in it. */
export interface Before {
  focus: { item: HTMLElement; items: HTMLElement[]; control: number } | null
  spots: Map<HTMLElement, Spot>
  height: number
  views?: (less: number) => void
}

/** Where each item of *list* stands in it; how it is drawn meanwhile, on a glide, is not counted. */
function spotsIn(list: HTMLElement): Map<HTMLElement, Spot> {
  const items = [...list.children].filter((item): item is HTMLElement => item instanceof HTMLElement && !item.hasAttribute(GONE))
  if (items.length > ROOM_FOR) return new Map()
  // One that is not positioned gives its items' places in what it is in.
  const [left, top] = getComputedStyle(list).position === 'static' ? [list.offsetLeft + list.clientLeft, list.offsetTop + list.clientTop] : [0, 0]
  return new Map(items.map((item) => [item, { x: item.offsetLeft - left, y: item.offsetTop - top, width: item.offsetWidth, height: item.offsetHeight }]))
}

/** The item of *list* that has the focus, and which of its controls does, counted from its end. */
export function focusIn(list: HTMLElement): Before['focus'] {
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || active === list || !list.contains(active)) return null
  const items = [...list.children] as HTMLElement[]
  const item = items.find((each) => each.contains(active))
  if (!item) return null
  const controls = focusables(item)
  return { item, items, control: controls.length - controls.indexOf(active) }
}

/** Read as a list is about to change, for `makeRoom` once it has. */
export const standing = (list: HTMLElement): Before => ({ spots: spotsIn(list), height: sizeOf(list, 'height'), views: viewsAround(list), focus: focusIn(list) })

/** What hears the key still held as the focus was given on, until it is let go of. */
let held: AbortController | undefined

/**
 * Lets nothing be pressed by a key that is still held: pressed by Enter, the button that takes an item away gives the focus
 * to the next one's, which the same Enter would press too, then the one after it, as long as it is down.
 */
function untilLetGo(): void {
  held?.abort()
  const hears = new AbortController()
  held = hears
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    if (!event.repeat) return hears.abort()
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  window.addEventListener('keydown', onKey, { capture: true, signal: hears.signal })
  window.addEventListener('keyup', onKey, { capture: true, signal: hears.signal })
}

/** The item that had the focus gone, gives it to the same control of the item now in its place, or of the last one. */
export function keepFocus(focus: Before['focus']): void {
  if (!focus || (focus.item.isConnected && !focus.item.hasAttribute('inert'))) return
  const active = document.activeElement
  if (active && active !== document.body && !focus.item.contains(active)) return
  const at = focus.items.indexOf(focus.item)
  const next = [...focus.items.slice(at + 1), ...focus.items.slice(0, at).reverse()].find((item) => item.isConnected && !item.hasAttribute('inert') && focusables(item).length > 0)
  if (!next) return
  const controls = focusables(next)
  controls[Math.max(0, controls.length - focus.control)].focus()
  untilLetGo()
}

/** Draws *item*, which the page has let go of, where it was, and lets it fade: a picture, that no one can reach or read. */
function fadeAway(list: HTMLElement, item: HTMLElement, { x, y, width, height }: Spot): void {
  for (const named of [item, ...item.querySelectorAll('[id], [name]')]) {
    named.removeAttribute('id')
    named.removeAttribute('name')
  }
  item.setAttribute('aria-hidden', 'true')
  item.setAttribute(GONE, '')
  item.inert = true
  Object.assign(item.style, { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, margin: '0', pointerEvents: 'none' })
  // Before the others, under them: after them, a list spaced or ruled by its last item would take it for that one.
  list.prepend(item)
  // It stands in the list, which is positioned for as long: a list has no class of its own for it.
  if (getComputedStyle(list).position === 'static') list.style.position = 'relative'
  item.animate([{ opacity: getComputedStyle(item).opacity }, { opacity: 0 }], { ...GOES, fill: 'forwards' }).onfinish = () => {
    item.remove()
    if (!list.querySelector(`:scope > [${GONE}]`)) list.style.removeProperty('position')
  }
}

/** Moves the items of *list*, just changed, from where they stood *before* (`standing`), and the list to its new height. */
export function makeRoom(list: HTMLElement, { spots: before, height, views, focus }: Before): void {
  keepFocus(focus)
  if (document.hidden || typeof list.animate !== 'function') return
  const now = spotsIn(list)
  const came = [...now.keys()].filter((item) => !before.has(item))
  const gone = [...before.keys()].filter((item) => !item.isConnected)
  if (list.children.length > ROOM_FOR || came.length > TOGETHER || (gone.length > TOGETHER && now.size > 0)) return
  glideSize(list, 'height', height, { views })
  for (const item of came) item.animate([{ opacity: 0 }, { opacity: getComputedStyle(item).opacity }], GLIDES)
  // Where motion is reduced, what stays is in its new place at once: what is gone would be drawn under it.
  if (isMotionReduced()) return
  // Cut at its edge as it glides, by an animation too.
  list.animate([{ overflowY: 'clip' }, { overflowY: 'clip' }], GLIDES)
  for (const [item, { x, y }] of now) {
    const was = before.get(item)
    if (!was || Math.abs(was.x - x) + Math.abs(was.y - y) < 1) continue
    // Added to a glide under way: an item moved again goes on from where it is seen.
    item.animate([{ transform: `translate(${was.x - x}px, ${was.y - y}px)` }, { transform: 'translate(0, 0)' }], { ...GLIDES, composite: 'add' })
  }
  for (const item of gone) fadeAway(list, item, before.get(item)!)
}

/** Keys for items told by a name that two of them may have: the second "Paris" is another than the first. */
export function keysOf(names: readonly unknown[]): string[] {
  const met = new Map<string, number>()
  return names.map((name, index) => {
    // A name that is no text (an element) says nothing of which it is: its place does.
    if (typeof name !== 'string' && typeof name !== 'number') return `at-${index}`
    const times = met.get(String(name)) ?? 0
    met.set(String(name), times + 1)
    return times ? `${name} (${times + 1})` : String(name)
  })
}
