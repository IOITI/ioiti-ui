// How each role arrives and leaves, the same in every component (design-system/guide/README.md, Motion), as recipes.ts
// holds the classes each role takes: a layer spreads its role's on its motion element rather than writing values of its
// own, so that a menu and a date picker open alike. An application gives them to a layer of its own.

import type { TargetAndTransition, Transition } from 'framer-motion'

import { motionTransitions } from './motion-tokens.js'

/** How a layer arrives and leaves: what a motion element takes (`<motion.div {...motionEntrances.floating('bottom')}>`). */
export interface MotionEntrance {
  /** Where it starts from: faint, a hair smaller, a few pixels toward what it comes from. */
  initial: TargetAndTransition
  /** Where it rests. */
  animate: TargetAndTransition
  /** How it goes, quicker than it came (`easeExit`). */
  exit: TargetAndTransition
  /** What it arrives with. */
  transition: Transition
}

/** The side of its trigger a layer is on, or the edge of the page a bar keeps to. */
type Side = 'top' | 'bottom' | 'left' | 'right'

/** How much smaller a layer starts, and how much smaller it is once gone: it grows and shrinks in place, never from a point. */
const ARRIVING = 0.97
const GONE = 0.98

/** *distance* pixels back toward the trigger, for a layer on this side of it: under it, it comes from above. */
function towardTrigger(side: Side, distance: number): { x?: number; y?: number } {
  if (side === 'bottom') return { y: -distance }
  if (side === 'top') return { y: distance }
  return { x: side === 'left' ? distance : -distance }
}

const AT_REST = { opacity: 1, scale: 1, x: 0, y: 0 }

/**
 * How each role arrives and leaves, on the motion's tokens (`motionTransitions`): about 200 to 400 ms to arrive without
 * overshoot, a few pixels, 150 ms to leave. Where motion is reduced, MotionConfig (IoitiProvider's) keeps the fades alone.
 */
export const motionEntrances = {
  /** What opens beside its trigger, on this side of it (a popover, a menu, a list, the bell's panel), and the palette. */
  floating: (side: Side = 'bottom'): MotionEntrance => ({
    initial: { opacity: 0, scale: ARRIVING, ...towardTrigger(side, 4) },
    animate: AT_REST,
    exit: { opacity: 0, scale: GONE, transition: motionTransitions.easeExit },
    transition: motionTransitions.springSnappy,
  }),
  /** A tooltip, on this side of what it names: nearer, as it is small. */
  tooltip: (side: Side = 'top'): MotionEntrance => ({
    initial: { opacity: 0, scale: ARRIVING, ...towardTrigger(side, 2) },
    animate: AT_REST,
    exit: { opacity: 0, scale: GONE, transition: motionTransitions.easeExit },
    transition: motionTransitions.springSnappy,
  }),
  /** A dialog, over its scrim: larger, it settles more slowly. */
  dialog: (): MotionEntrance => ({
    initial: { opacity: 0, scale: ARRIVING, y: 6 },
    animate: AT_REST,
    exit: { opacity: 0, scale: GONE, transition: motionTransitions.easeExit },
    transition: motionTransitions.springGentle,
  }),
  /** A toast, a bar over the page (SaveBar, the selection's), a card docked in a corner: from the edge it leaves by. */
  bar: (edge: 'top' | 'bottom' = 'bottom'): MotionEntrance => ({
    initial: { opacity: 0, scale: ARRIVING, y: edge === 'top' ? -16 : 16 },
    animate: AT_REST,
    exit: { opacity: 0, scale: GONE, y: edge === 'top' ? -8 : 8, transition: motionTransitions.easeExit },
    transition: motionTransitions.springSnappy,
  }),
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
      exit: { ...shut, transition: motionTransitions.easeExit },
      transition: motionTransitions.easeSoft,
    }
  },
  /** The scrim behind a dialog, a sheet, the drawer, the palette: a fade. */
  scrim: (): MotionEntrance => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: motionTransitions.easeExit },
    transition: motionTransitions.easeFast,
  }),
}
