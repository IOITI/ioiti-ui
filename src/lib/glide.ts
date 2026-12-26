// What is drawn glides to what it becomes. React draws what is new at once, as it always did; the elements told by `drawn`
// are then put back where they were, and moved from there until they stand where React left them. So nothing is rendered
// at each frame (a chart, and the table a screen reader reads beside it), and a drawing at rest is React's alone.
import { cancelFrame, cubicBezier, frame } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { useEffect, useLayoutEffect, useState } from 'react'
import type { RefCallback } from 'react'

import { motionTransitions } from './motion-tokens.js'

/** The attributes of an element that follow the drawing, as React names them; `undefined` where it has none. */
type Attributes = Record<string, string | number | undefined>

export interface GlideOptions<Drawing> {
  /** Whether two drawings are the same: nothing moves then. */
  same: (a: Drawing, b: Drawing) => boolean
  /** Each step from what is drawn, at rest or on its way, to what it becomes (0 to 1); `null` where that is drawn at once. */
  between: (from: Drawing, to: Drawing) => ((progress: number) => Drawing) | null
  /** Always drawn at once: motion reduced, or not wanted. */
  still?: boolean
}

/** Plays the steps of a glide on the page's frames, its first at the first of them, however late that one is. */
export function play(step: (progress: number) => void, end: () => void, transition: Transition = motionTransitions.easeSoft): () => void {
  const { duration, ease } = transition as { duration: number; ease: [number, number, number, number] }
  const eased = cubicBezier(...ease)
  let start: number | null = null
  const next = ({ timestamp }: { timestamp: number }) => {
    start ??= timestamp
    const progress = (timestamp - start) / (duration * 1000)
    if (progress < 1) return step(eased(progress))
    cancelFrame(next)
    end()
  }
  frame.render(next, true)
  return () => cancelFrame(next)
}

/** The names the page has for what React names otherwise. */
const NAMES: Record<string, string> = { clipPath: 'clip-path' }

/** Writes what of an element's attributes is not as it was written *before*: the browser works again for each, even one the same. */
function write(element: Element, attributes: Attributes, before: Attributes | undefined): void {
  for (const name in attributes) {
    const value = attributes[name]
    if (before && before[name] === value) continue
    if (value === undefined) element.removeAttribute(NAMES[name] ?? name)
    else element.setAttribute(NAMES[name] ?? name, String(value))
  }
}

type Drawer<Drawing> = (drawing: Drawing) => Attributes

/** What one chart draws: its elements by their names, how each is drawn, and the glide under way. */
function createGlide<Drawing>(at: Drawing | null) {
  const elements = new Map<string, Element>()
  const refs = new Map<string, RefCallback<Element>>()
  /** How each element is drawn, as React last drew it; and as the render under way says, which may never be shown. */
  let drawers = new Map<string, Drawer<Drawing>>()
  let given = new Map<string, Drawer<Drawing>>()
  let goal = at
  /** What is drawn on the way; `null` at rest, where React's drawing stands. */
  let shown: Drawing | null = null
  /** What each element was last given on the way: nothing is known of it once React has drawn. */
  const written = new Map<string, Attributes>()
  let stop: (() => void) | null = null
  /** Taken off the page on its way (an <Activity> hid it), its elements left where they were. */
  let left = false

  const draw = (drawing: Drawing) => {
    for (const [id, element] of elements) {
      const attributes = drawers.get(id)?.(drawing)
      if (!attributes) continue
      write(element, attributes, written.get(id))
      written.set(id, attributes)
    }
  }
  const halt = () => {
    stop?.()
    stop = null
    shown = null
  }

  /** An element's ref, the same one as long as it is there: framer-motion's elements hear of no other. */
  const refOf = (id: string): RefCallback<Element> => {
    const known = refs.get(id)
    if (known) return known
    const ref = (element: Element | null) => {
      if (!element) return
      elements.set(id, element)
      return () => {
        if (elements.get(id) === element) elements.delete(id)
      }
    }
    refs.set(id, ref)
    return ref
  }

  return {
    /** A render begins. */
    begin: () => {
      given = new Map()
    },
    drawn: (id: string, of: Drawer<Drawing>): RefCallback<Element> => {
      given.set(id, of)
      return refOf(id)
    },
    /** What React has just drawn: glided to where it differs from what was drawn. */
    to: (next: Drawing | null, { same, between, still = false }: GlideOptions<Drawing>) => {
      // What is no longer drawn and fades goes on moving with the rest.
      for (const [id, of] of drawers) if (!given.has(id) && elements.has(id)) given.set(id, of)
      drawers = given
      written.clear()
      for (const id of refs.keys()) if (!drawers.has(id)) refs.delete(id)
      const before = goal
      goal = next
      if (next === null) return halt()
      if (before !== null && (before === next || same(before, next)) && !(shown && still)) {
        // Drawn again on its way (a point is read): React may have put what it added where it will be.
        if (shown || left) draw(shown ?? next)
        left = false
        return
      }
      const [from, moving] = [shown ?? before, shown !== null || left]
      left = false
      halt()
      const step = still || from === null || document.hidden ? null : between(from, next)
      // Drawn by React already, but for what a glide left on its way.
      if (!step) return moving ? draw(next) : undefined
      const show = (progress: number) => {
        shown = step(progress)
        draw(shown)
      }
      show(0)
      stop = play(show, () => {
        halt()
        if (goal !== null) draw(goal)
      })
    },
    /** Draws again, where they stand now, the elements of these names: those that show more than the drawing. */
    redraw: (names: readonly string[]) => {
      const drawing = shown ?? goal
      if (drawing === null) return
      for (const id of names) {
        const [element, attributes] = [elements.get(id), drawers.get(id)?.(drawing)]
        if (!element || !attributes) continue
        write(element, attributes, written.get(id))
        written.set(id, attributes)
      }
    },
    leave: () => {
      left ||= shown !== null
      halt()
    },
  }
}

/** Gives an element its attributes, as each drawing has them, under a name of its own. */
export interface Drawn<Drawing> {
  <Of extends Attributes>(name: string, of: (drawing: Drawing) => Of): Of & { ref: RefCallback<Element> }
  /** Draws again by hand the elements of these names, which show more than the drawing says: a moment that is played. */
  redraw: (names: readonly string[]) => void
}

/**
 * Draws what glides: `drawn(name, of)` gives an element its attributes, `of` the drawing it is given, under a name of its
 * own in the drawing. `<line {...drawn('zero', (drawing) => ({ y1: y(drawing, 0), y2: y(drawing, 0) }))} />`. Interrupted
 * by newer data, it goes on from where it is. `null` while there is nothing to draw.
 */
export function useGlide<Drawing>(drawing: Drawing | null, options: GlideOptions<Drawing>): Drawn<Drawing> {
  const [glide] = useState(() => createGlide(drawing))
  glide.begin()
  useLayoutEffect(() => glide.to(drawing, options))
  useEffect(() => () => glide.leave(), [glide])

  function drawn<Of extends Attributes>(name: string, of: (drawing: Drawing) => Of): Of & { ref: RefCallback<Element> } {
    return { ...of(drawing as Drawing), ref: glide.drawn(name, of) }
  }
  return Object.assign(drawn, { redraw: glide.redraw })
}
