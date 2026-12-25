// Where one is led: a part of a page a link names (#part), a row an action made, the first field to correct. It is brought
// in sight and marked for a moment (mark.ts, motion.css), since on a page that cannot scroll as far, or that shows it
// already, nothing would say which part it is.
import { markOnceSeen } from './mark.js'
import { isMotionReduced } from './motion.js'

/** The height of what scrolls *element*: the nearest frame around it that does, or the window. */
function frameHeight(element: Element): number {
  for (let frame = element.parentElement; frame; frame = frame.parentElement) {
    if (frame.scrollHeight > frame.clientHeight && /auto|scroll/.test(getComputedStyle(frame).overflowY)) return frame.clientHeight
  }
  return window.innerHeight
}

/** Whether *element* is more of a page than a part of it: taller than half of what one sees of it at once. */
const isTall = (element: Element) => element.getBoundingClientRect().height > frameHeight(element) / 2

const SIDES = ['top', 'right', 'bottom', 'left'] as const

/**
 * Whether *element* only holds one box as large as itself, as a place to lead to around a panel does
 * (`<div id="day"><DayPanel /></div>`): it has none of that box's corners, which the outline then follows.
 */
function holdsOneBox(element: Element): boolean {
  const box = element.childElementCount === 1 ? element.firstElementChild : null
  if (!box || parseFloat(getComputedStyle(element).borderTopLeftRadius) > 0) return false
  const outer = element.getBoundingClientRect()
  const inner = box.getBoundingClientRect()
  return SIDES.every((side) => Math.abs(outer[side] - inner[side]) < 1)
}

/**
 * Marks *element* as the part one is led to, once it is looked at. A tall one takes no mark: it fills what one sees, and an
 * outline around most of a page says nothing. Gives what stops waiting for a hidden tab.
 */
export function markLanded(element: Element): () => void {
  return isTall(element) ? () => {} : markOnceSeen(element, 'landed', holdsOneBox(element) ? 'inner' : '')
}

/**
 * Brings *element* in sight and marks it for a moment: what an action made, the first field to correct, a day chosen
 * elsewhere. It goes to the middle of its frame, or to its top where it is tall, smoothly unless motion is reduced; the
 * options are `scrollIntoView`'s, over these. A tall one takes no mark, a table's row takes the one of a row that came.
 * AppShell does as much for the part an address names (`#part`). Nothing for an element that is not there.
 */
export function landOn(element: Element | null | undefined, options: ScrollIntoViewOptions = {}): void {
  if (!element) return
  const { block = isTall(element) ? 'start' : 'center', inline = 'nearest', behavior = 'smooth' } = options
  element.scrollIntoView?.({ block, inline, behavior: isMotionReduced() ? 'instant' : behavior })
  markLanded(element)
}
