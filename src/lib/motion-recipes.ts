// How each role arrives and leaves, the same in every component (design-system/guide/README.md, Motion), as recipes.ts
// holds the classes each role takes: a layer spreads its role's on its motion element rather than writing values of its
// own, so that a menu and a date picker open alike. An application gives them to a layer of its own.
//
// Each look moves as what it is made of. The material is read on <html> each time an entrance is called, at each render
// of the layer: what opens follows the look shown, an application's own layers too. What a stylesheet draws meanwhile
// (the light along the edge of glass, the relief that closes under a sticker) hangs on `glass-opens`, which the recipes of
// what opens carry (recipes.ts; drawn by glass.css and ink.css).

import type { TargetAndTransition, Transition } from 'framer-motion'

import { motionTransitions } from './motion-tokens.js'
import { shownMaterial } from './theme.js'

/** How a layer arrives and leaves: what a motion element takes (`<motion.div {...motionEntrances.floating('bottom')}>`). */
export interface MotionEntrance {
  /** Where it starts from: faint, and a hair from its size and its place, as the look shown moves. */
  initial: TargetAndTransition
  /** Where it rests. */
  animate: TargetAndTransition
  /** How it goes, quicker than it came. */
  exit: TargetAndTransition
  /** What it arrives with. */
  transition: Transition
}

/** The side of its trigger a layer is on, or the edge of the page a bar keeps to. */
type Side = 'top' | 'bottom' | 'left' | 'right'

const { easeExit, easeFast, easeSoft, springGentle, springSnappy } = motionTransitions

/** What the page is made of now. Flat where there is no document (a page drawn on a server). */
const material = () => (typeof document === 'undefined' ? 'flat' : shownMaterial())

const AT_REST = { opacity: 1, scale: 1, x: 0, y: 0 }

/** Down from the top edge of the page, up from its bottom: which way a bar comes. */
const fromEdge = (edge: 'top' | 'bottom', distance: number) => (edge === 'top' ? -distance : distance)

/* ───────────── flat: the design's own ───────────── */

/** How much smaller a layer starts, and how much smaller it is once gone: it grows and shrinks in place, never from a point. */
const ARRIVING = 0.97
const GONE = 0.98

/** *distance* pixels back toward the trigger, for a layer on this side of it: under it, it comes from above. */
function towardTrigger(side: Side, distance: number): { x?: number; y?: number } {
  if (side === 'bottom') return { y: -distance }
  if (side === 'top') return { y: distance }
  return { x: side === 'left' ? distance : -distance }
}

const beside = (side: Side, distance: number): MotionEntrance => ({
  initial: { opacity: 0, scale: ARRIVING, ...towardTrigger(side, distance) },
  animate: AT_REST,
  exit: { opacity: 0, scale: GONE, transition: easeExit },
  transition: springSnappy,
})

/* ───────────── glass: it comes forward, slowly, a light going along its edge (glass.css) ───────────── */

const glass = (edge?: 'top' | 'bottom'): MotionEntrance => ({
  initial: { opacity: 0, scale: 0.985, ...(edge && { y: fromEdge(edge, 16) }) },
  animate: AT_REST,
  exit: { opacity: 0, scale: 0.99, ...(edge && { y: fromEdge(edge, 8) }), transition: easeExit },
  transition: easeSoft,
})

/* ───────────── sticker and print: of paper ───────────── */

// A piece of paper is put down whole, around its own middle: not from the corner beside what opened it, which a component
// gives its layer, and around which the far corner of a layer that turns would swing twice as far.
const WHOLE = { originX: 0.5, originY: 0.5 }

/** Where a sticker is held before it is put down, and where it is once peeled off: nearer the eye, so larger, and turned. */
interface Held {
  x?: number
  y: number
  rotate: number
  scale: number
}

/** Beside its trigger, whichever side it is on: up and to the right, away from its relief, which falls down to the left. */
const HELD: Held = { x: 9, y: -12, rotate: 3, scale: 1.05 }
/** A dialog, much larger: its corners go as far, turning by a third as much. */
const HELD_WIDE: Held = { x: 6, y: -8, rotate: 1, scale: 1.02 }

/** Put down in its place, its relief closing under it (ink.css), and peeled off the same way, in easeFast's time. */
const sticker = (held: Held, peeled: Held = held): MotionEntrance => ({
  initial: { ...WHOLE, opacity: 0, ...held },
  animate: { ...WHOLE, ...AT_REST, rotate: 0 },
  exit: { opacity: 0, ...peeled, transition: { ...easeExit, duration: 0.2 } },
  transition: easeSoft,
})

/** Stamped: from larger than it is, in easeExit's time; a bar less so, which comes from its edge. The ink then only fades. */
const print = (edge?: 'top' | 'bottom'): MotionEntrance => ({
  initial: { ...WHOLE, opacity: 0, scale: edge ? 1.03 : 1.07, ...(edge && { y: fromEdge(edge, 16) }) },
  animate: { ...WHOLE, ...AT_REST },
  exit: { opacity: 0, transition: easeExit },
  transition: { ...easeSoft, duration: 0.15 },
})

/**
 * How each role arrives and leaves, on the motion's tokens (`motionTransitions`): up to about 400 ms to arrive without
 * overshoot, a few pixels, 150 ms to leave. In the look shown as they are called: flat, a layer comes from its trigger;
 * glass comes forward as a light goes along its edge; a sticker is put down, turning, and peeled off; print is stamped. A
 * tooltip, a fold and a scrim are the same in every look. Where motion is reduced, MotionConfig (IoitiProvider's) keeps
 * the fades alone.
 */
export const motionEntrances = {
  /** What opens beside its trigger, on this side of it: a popover, a menu, a list, the bell's panel. */
  floating: (side: Side = 'bottom'): MotionEntrance => {
    switch (material()) {
      case 'glass':
        return glass()
      case 'sticker':
        return sticker(HELD)
      case 'print':
        return print()
      default:
        return beside(side, 4)
    }
  },
  /** A tooltip, on this side of what it names: nearer, as it is small. */
  tooltip: (side: Side = 'top'): MotionEntrance => beside(side, 2),
  /** A dialog, over its scrim: larger, it settles more slowly. */
  dialog: (): MotionEntrance => {
    switch (material()) {
      case 'glass':
        return glass()
      case 'sticker':
        return sticker(HELD_WIDE)
      case 'print':
        return print()
      default:
        return {
          initial: { opacity: 0, scale: ARRIVING, y: 6 },
          animate: AT_REST,
          exit: { opacity: 0, scale: GONE, transition: easeExit },
          transition: springGentle,
        }
    }
  },
  /** The palette: asked by a key, it is there at once, from above as what floats; as large as a dialog, made of paper it moves as one. */
  palette: (): MotionEntrance => (material() === 'flat' ? beside('bottom', 4) : motionEntrances.dialog()),
  /** A toast, a bar over the page (SaveBar, the selection's), a card docked in a corner: from the edge it leaves by. */
  bar: (edge: 'top' | 'bottom' = 'bottom'): MotionEntrance => {
    switch (material()) {
      case 'glass':
        return glass(edge)
      case 'sticker':
        return sticker({ ...HELD_WIDE, x: 0, y: fromEdge(edge, 16) }, { ...HELD_WIDE, x: 0, y: fromEdge(edge, 8) })
      case 'print':
        return print(edge)
      default:
        return {
          initial: { opacity: 0, scale: ARRIVING, y: fromEdge(edge, 16) },
          animate: AT_REST,
          exit: { opacity: 0, scale: GONE, y: fromEdge(edge, 8), transition: easeExit },
          transition: springSnappy,
        }
    }
  },
  /**
   * What unfolds in the page, what is around it making room: a row opened, a message under a field, by its height; a chip
   * that comes into a bar, by its width. On an element that cuts what it holds (`overflow-hidden`), without padding or
   * margin of its own.
   */
  fold: (side: 'height' | 'width' = 'height'): MotionEntrance => {
    const shut = side === 'height' ? { height: 0, opacity: 0 } : { width: 0, opacity: 0 }
    return {
      initial: shut,
      animate: side === 'height' ? { height: 'auto', opacity: 1 } : { width: 'auto', opacity: 1 },
      exit: { ...shut, transition: easeExit },
      transition: easeSoft,
    }
  },
  /** The scrim behind a dialog, a sheet, the drawer, the palette: a fade. */
  scrim: (): MotionEntrance => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: easeExit },
    transition: easeFast,
  }),
}
