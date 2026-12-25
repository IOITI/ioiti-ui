// The digits of a figure that changed, moved as it changes: drawn over its text for as long as they move, each where the text
// has it, kerning and all, then taken away. The text itself is there throughout, for whoever reads it, copies it or hears it.
import { partsOf } from './figure.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const MOVE = timing(motionTransitions.easeSoft)

/** How long the digits of a figure move, in milliseconds. */
export const DIGITS_MS = MOVE.duration

/** A character of a line of text: where it starts, from the start of the line. */
interface Glyph {
  char: string
  x: number
}

function glyphsOf(box: Element): Glyph[] {
  const text = box.firstChild as Text
  const start = box.getBoundingClientRect().left
  const range = document.createRange()
  let at = 0
  return [...text.data].map((char) => {
    range.setStart(text, at)
    at += char.length
    range.setEnd(text, at)
    return { char, x: range.getBoundingClientRect().left - start }
  })
}

/** What stays as the figure changes, a run of text that glides *by* pixels to where it is; what comes and what goes. */
interface Way {
  stays: { text: string; x: number; by: number }[]
  comes: Glyph[]
  goes: Glyph[]
}

/** The way from a line of text to the next, whose characters stand at *was* and *now*. */
function wayOf(from: string, to: string, was: Glyph[], now: Glyph[]): Way {
  const [before, after] = [partsOf(from), partsOf(to)]
  const [oldHead, head] = [[...before.head].length, [...after.head].length]
  const [oldEnd, end] = [oldHead + before.digits.length, head + after.digits.length]
  // Counted from the last digit, whatever the figure gains or loses before it.
  const kept = Math.min(before.digits.length, after.digits.length)
  const way: Way = { stays: [], comes: now.slice(head, end - kept), goes: was.slice(oldHead, oldEnd - kept) }

  /** Beside what stays before it, and moving as it does: the same run of text, which keeps its kerning. */
  let joins = false
  const stay = (text: string, x: number, by: number) => {
    const last = way.stays.at(-1)
    if (joins && last && Math.abs(last.by - by) < 0.1) last.text += text
    else way.stays.push({ text, x, by })
    joins = true
  }

  if (after.head) stay(after.head, 0, 0)
  if (way.comes.length > 0 || way.goes.length > 0) joins = false
  for (let at = kept; at > 0; at -= 1) {
    const [old, one] = [was[oldEnd - at], now[end - at]]
    if (old.char === one.char) {
      stay(one.char, one.x, old.x - one.x)
      continue
    }
    way.goes.push(old)
    way.comes.push(one)
    joins = false
  }
  if (after.tail) stay(after.tail, now[end].x, was[oldEnd].x - now[end].x)
  return way
}

function piece(className: string, text = '', x = 0): HTMLElement {
  const element = document.createElement('span')
  element.className = className
  element.textContent = text
  if (x) element.style.left = `${x}px`
  return element
}

/**
 * Moves the digits of a figure that changed, from *from*, the text it had: from below as it rises (*way*, 1), from above as
 * it falls (-1). *host* holds the element of its text, which has the new one already. Gives what ends it before its time;
 * nothing where nothing moves: a figure out of sight, one on several lines, a browser that animates nothing.
 */
export function moveDigits(host: HTMLElement, from: string, way: 1 | -1): (() => void) | undefined {
  const said = host.firstElementChild
  if (!(said instanceof HTMLElement) || document.hidden || typeof host.animate !== 'function') return
  if (said.getClientRects().length !== 1 || typeof document.createRange().getBoundingClientRect !== 'function') return
  const over = piece('pointer-events-none absolute top-0 left-0 whitespace-pre select-none')
  over.setAttribute('aria-hidden', 'true')
  const ghost = piece('invisible absolute top-0 left-0', from)
  over.append(ghost)
  host.append(over)
  const { stays, comes, goes } = wayOf(from, said.textContent ?? '', glyphsOf(ghost), glyphsOf(said))
  ghost.remove()

  const runs = stays.map(({ text, x }) => piece('absolute top-0 left-0', text, x))
  // One reel for all of them, which moves by a line behind a window a line high: what goes on it, and what comes a line under
  // (or over) that. A layer for each digit would be many to move, on a page of twelve figures.
  const reel = piece('absolute inset-0')
  reel.append(
    ...goes.map(({ char, x }) => piece('absolute top-0 left-0', char, x)),
    ...comes.map(({ char, x }) => piece(way > 0 ? 'absolute top-full left-0' : 'absolute -top-full left-0', char, x)),
  )
  // As high as the line, by a digit no one sees.
  const pane = piece('absolute top-0 left-0 overflow-x-visible overflow-y-clip')
  pane.append(piece('invisible', '0'), reel)
  over.append(...runs, pane)
  said.style.opacity = '0'

  const there = `translateY(${way * -100}%)`
  reel.style.transform = there
  reel.animate([{ transform: 'translateY(0%)' }, { transform: there }], MOVE)
  runs.forEach((run, at) => {
    const { by } = stays[at]
    if (Math.abs(by) > 0.05) run.animate([{ transform: `translateX(${by}px)` }, { transform: 'translateX(0px)' }], MOVE)
  })
  const end = () => {
    clearTimeout(timer)
    over.remove()
    said.style.opacity = ''
  }
  const timer = setTimeout(end, DIGITS_MS)
  return end
}
