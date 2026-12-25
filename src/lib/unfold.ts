// What comes into the flow of a page and goes from it, a message under its field, an error under its button: what is around
// it makes room for it, and takes the room back, in a fold's times (motionEntrances.fold). It does not know where it stands
// (a form's column, a row of buttons, a sentence), so the room it takes is measured: its height, and the gap or the margin
// that came with it. By an animation of the browser's: there is none in a test, where it is simply there, then gone.
import { GLIDING_ATTRIBUTE, sizeOf } from './gliding-size.js'
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const COMES = timing(motionTransitions.easeSoft)
const GOES = timing(motionTransitions.easeExit)

/** How a message is drawn on its way: its height, how far it stands from what is before it, its strength. */
type Look = Keyframe

/** What a message is in: the nearest around it that is drawn, not a QueryState's box, which lays nothing out. */
function frameOf(box: HTMLElement): HTMLElement | null {
  let frame = box.parentElement
  while (frame && ['contents', 'inline'].includes(getComputedStyle(frame).display)) frame = frame.parentElement
  return frame
}

/**
 * The room *box* takes in what it is in, in pixels. Read without it for a moment, out of the document rather than hidden: a
 * column spaced by its children's margins (`space-y-*`) gives the one before it a margin because it is there, seen or not.
 */
function roomOf(box: HTMLElement): number {
  const frame = frameOf(box)
  const parent = box.parentNode
  if (!frame || !parent) return 0
  const withIt = sizeOf(frame, 'height')
  const next = box.nextSibling
  box.remove()
  const without = sizeOf(frame, 'height')
  parent.insertBefore(box, next)
  return Math.max(0, withIt - without) || 0
}

/** How *box* is drawn while it takes no room. Beside something taller, in a line of text, where motion is reduced: faded alone. */
function shutLook(box: HTMLElement): Look {
  if (isMotionReduced() || getComputedStyle(box).display === 'inline') return { opacity: 0 }
  const room = roomOf(box)
  if (room < 1) return { opacity: 0 }
  const height = sizeOf(box, 'height')
  // Part of its height was there already: the row it is in was that tall.
  if (room < height) return { opacity: 0, height: `${height - room}px` }
  const margin = Number.parseFloat(getComputedStyle(box).marginTop) || 0
  return {
    opacity: 0,
    height: '0px',
    marginTop: `${margin - (room - height)}px`,
    paddingTop: '0px',
    paddingBottom: '0px',
    borderTopWidth: '0px',
    borderBottomWidth: '0px',
  }
}

/** How *box* is drawn now, at rest or on its way, in what *shut* changes. */
function lookNow(box: HTMLElement, shut: Look): Look {
  const style = getComputedStyle(box)
  return Object.fromEntries(Object.keys(shut).map((name) => [name, style[name as 'opacity']]))
}

function move(box: HTMLElement, from: Look, to: Look, options: KeyframeAnimationOptions, done?: () => void): Animation {
  box.setAttribute(GLIDING_ATTRIBUTE, '')
  const way = box.animate([from, to], options)
  way.onfinish = () => {
    box.removeAttribute(GLIDING_ATTRIBUTE)
    done?.()
  }
  return way
}

/** A message on its way, which can be left where it is, to go back from there. */
export interface Unfolding {
  /** Stops it, and gives how it was drawn, for it to go on from. */
  leave: () => Look
}

/** Where nothing can be animated (a test), or no one would see it: what comes is simply there, what goes is gone. */
const atOnce = (box: HTMLElement) => typeof box.animate !== 'function' || document.hidden

/** *box*, just drawn, unfolds: from nothing, or, it was on its way out, *from* where it was left; `null`, it is there at once. */
export function unfold(box: HTMLElement, from?: Look): Unfolding | null {
  if (atOnce(box)) return null
  const start = from ?? shutLook(box)
  const way = move(box, start, lookNow(box, start), COMES)
  return leaving(box, way, start)
}

/** *box* folds away, then *gone* is told; `null`, and it may go at once: *gone* is left to who asked. */
export function foldAway(box: HTMLElement, gone: () => void): Unfolding | null {
  if (atOnce(box)) return null
  const end = shutLook(box)
  // Held folded until it is taken out of the page.
  const way = move(box, lookNow(box, end), end, { ...GOES, fill: 'forwards' }, gone)
  return leaving(box, way, end)
}

function leaving(box: HTMLElement, way: Animation, shut: Look): Unfolding {
  return {
    leave: () => {
      const look = lookNow(box, shut)
      way.onfinish = null
      way.cancel()
      box.removeAttribute(GLIDING_ATTRIBUTE)
      return look
    },
  }
}
