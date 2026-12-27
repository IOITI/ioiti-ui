// A part of the page laid over all of it, and back in its place: the very same element, moved by its position alone, so that
// nothing in it is made again (a chart's zoom, a field's words, how far a list is scrolled). Something as large keeps its
// place meanwhile. What it holds is laid out once, at the size it goes to, and only its frame changes size on the way.
import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { devWarn } from './dev.js'
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'
import { hints, previews } from './passing.js'
import { SCRIM } from './recipes.js'
import { cn } from './utils.js'

/** On a part for as long as it is over the page, its way back included: what is under it does not show through it. */
const OVER_ATTRIBUTE = 'data-over'

const COMES = timing(motionTransitions.easeSoft)
const GOES = timing(motionTransitions.easeFast)

type Styles = Partial<Record<'position' | 'inset' | 'top' | 'left' | 'right' | 'bottom' | 'width' | 'height' | 'minWidth' | 'minHeight' |
  'maxWidth' | 'maxHeight' | 'margin' | 'zIndex' | 'overflow' | 'flex', string>>

/** Close to the edges of the window, by which the page is still seen; over the shell, under what opens over the page. */
const LARGE: Styles = { inset: 'clamp(8px, 2vw, 24px)', width: 'auto', height: 'auto' }
/** Out of the page, whatever its classes say of its size. */
const OVER: Styles = { position: 'fixed', zIndex: '40', margin: '0', minWidth: '0', minHeight: '0', maxWidth: 'none', maxHeight: 'none' }
const UNDER_IT = '39'
/** Where a part on its way is written to be. */
const PLACED: Styles = { top: '', left: '', right: '', bottom: '', width: '', height: '' }

const write = (element: HTMLElement, styles: Styles) => Object.assign(element.style, styles)
const clear = (element: HTMLElement, styles: Styles) => write(element, Object.fromEntries(Object.keys(styles).map((name) => [name, ''])))

/** Where it is seen, on its way too, as the styles that would put it there. */
function placeOf(element: HTMLElement) {
  const { top, left, width, height } = element.getBoundingClientRect()
  return { top: `${top}px`, left: `${left}px`, right: 'auto', bottom: 'auto', width: `${width}px`, height: `${height}px` }
}

/** Where it is seen, and how: its ground, its edge and its relief, which are others over the page than in its place. */
function seen(element: HTMLElement) {
  const { backgroundColor, borderColor, boxShadow } = getComputedStyle(element)
  return { ...placeOf(element), backgroundColor, borderColor, boxShadow }
}

/** *part*, what is laid over the page; *held*, what it holds under its header. */
interface Parts {
  part: HTMLElement
  held: HTMLElement
}

function createLaidOver({ part, held }: Parts, press: () => void) {
  /** Keeps the part's place in the page: laid out as it (its column, its margins), not seen. The scrim is in it. */
  const place = document.createElement('div')
  const scrim = document.createElement('div')
  place.setAttribute('aria-hidden', 'true')
  Object.assign(place.style, { visibility: 'hidden', padding: '0', border: '0' })
  scrim.className = cn('fixed inset-0', SCRIM)
  Object.assign(scrim.style, { visibility: 'visible', zIndex: UNDER_IT })
  scrim.addEventListener('click', press)
  place.append(scrim)

  let moves: Animation[] = []
  /** What it holds, kept at the size it goes to, on the way. */
  let shape: Styles = {}
  /** On its way back, which a scroll of the page ends: its place is elsewhere then, and it is there at once. */
  let returning: AbortController | null = null
  /** How the page scrolled before it was held still. */
  let scrolling: string | null = null

  const halt = () => {
    returning?.abort()
    returning = null
    for (const move of moves) move.cancel()
    moves = []
    clear(held, shape)
    clear(part, { overflow: '' })
    shape = {}
  }
  const keep = (className: string) => {
    const { width, height } = placeOf(part)
    place.className = className
    // As wide as it was where nothing stretches it (in a row), never wider than its room.
    Object.assign(place.style, { height, minWidth: `min(${width}, 100%)` })
    part.after(place)
  }
  const go = (from: ReturnType<typeof seen>, to: ReturnType<typeof seen>, dim: number, size: Styles, how: typeof COMES, done: () => void) => {
    if (typeof part.animate !== 'function' || document.hidden) return done()
    // Motion reduced, it is there at once, and what it holds fades in.
    const still = isMotionReduced()
    if (!still) {
      shape = size
      write(held, shape)
      write(part, { overflow: 'clip' })
    }
    const way = held.animate([{ opacity: 0 }, { opacity: 1 }], how)
    moves = [
      way,
      scrim.animate([{ opacity: dim }, { opacity: how === COMES ? 1 : 0 }], { ...how, fill: 'forwards' }),
      ...(still ? [] : [part.animate([from, to], how)]),
    ]
    way.onfinish = () => {
      halt()
      done()
    }
  }
  const drop = () => {
    halt()
    clear(part, { ...OVER, ...LARGE, ...PLACED })
    part.removeAttribute(OVER_ATTRIBUTE)
    place.remove()
    if (scrolling !== null) document.body.style.overflow = scrolling
    scrolling = null
  }
  /** What was said beside what it holds is beside nothing once it goes. */
  const silence = () => {
    hints.leave()
    previews.leave()
  }

  return {
    /** Lays it over the page, from its place or from where it was on its way back; *there*, at once. */
    lay(className: string, there: boolean) {
      silence()
      const from = seen(part)
      const dim = place.isConnected ? Number(getComputedStyle(scrim).opacity) : 0
      halt()
      if (!place.isConnected) keep(className)
      scrolling ??= document.body.style.overflow
      document.body.style.overflow = 'hidden'
      clear(part, PLACED)
      write(part, { ...OVER, ...LARGE })
      part.setAttribute(OVER_ATTRIBUTE, '')
      const { width, height } = placeOf(held)
      const to = seen(part)
      const reach = scrim.getBoundingClientRect()
      if (reach.width > 0 && (reach.width < document.documentElement.clientWidth || reach.height < window.innerHeight - 1)) devWarn('panel-held-in')
      // Its ground at once: what it goes over does not show through it.
      if (!there) go({ ...from, backgroundColor: to.backgroundColor }, to, dim, { width, height, flex: 'none' }, COMES, () => {})
    },
    /** Puts it back, what it holds being already as it will be there. */
    back() {
      silence()
      const from = seen(part)
      const dim = Number(getComputedStyle(scrim).opacity)
      drop()
      // Where the page has it now, whatever changed meanwhile: kept for it, and gone to.
      const { width } = placeOf(held)
      const to = seen(part)
      keep(place.className)
      write(part, { ...OVER, ...placeOf(part) })
      part.setAttribute(OVER_ATTRIBUTE, '')
      go(from, to, dim, { width }, GOES, drop)
      if (!place.isConnected) return
      returning = new AbortController()
      const scrolled = (event: Event) => (event.target as Node).contains(part) && drop()
      document.addEventListener('scroll', scrolled, { capture: true, signal: returning.signal })
    },
    drop,
  }
}

/**
 * Lays *part* over the page while *on*, growing from its place, and puts it back as it turns false; *on* as it is first
 * drawn, it is simply there. *held* is what it holds under its header, *className* its own, which what keeps its place takes;
 * *press*, a press beside it.
 */
export function useLaidOver(
  part: RefObject<HTMLElement | null>,
  held: RefObject<HTMLElement | null>,
  { on, className = '', press }: { on: boolean; className?: string; press: () => void },
): void {
  const laid = useRef<ReturnType<typeof createLaidOver>>(null)
  const fromTheStart = useRef(on)
  const latest = useRef({ className, press })
  useLayoutEffect(() => {
    latest.current = { className, press }
  })
  useLayoutEffect(() => {
    if (!on) {
      fromTheStart.current = false
      laid.current?.back()
    } else if (part.current && held.current) {
      laid.current ??= createLaidOver({ part: part.current, held: held.current }, () => latest.current.press())
      laid.current.lay(latest.current.className, fromTheStart.current)
    }
  }, [on, part, held])
  useLayoutEffect(
    () => () => {
      laid.current?.drop()
      laid.current = null
    },
    [],
  )
}
