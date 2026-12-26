import type { Transition } from 'framer-motion'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { motionEntrances } from './motion-recipes.js'
import type { MotionEntrance } from './motion-recipes.js'
import { motionTransitions } from './motion-tokens.js'
import { applyMaterial, MATERIALS } from './theme.js'
import type { Material } from './theme.js'

const SIDES = ['top', 'bottom', 'left', 'right'] as const

/** Every entrance, by its name: each role on each side it may be on. Asked for once a look is shown. */
const EVERY: [string, () => MotionEntrance][] = [
  ...SIDES.map((side): [string, () => MotionEntrance] => [`floating, ${side}`, () => motionEntrances.floating(side)]),
  ...SIDES.map((side): [string, () => MotionEntrance] => [`tooltip, ${side}`, () => motionEntrances.tooltip(side)]),
  ['dialog', () => motionEntrances.dialog()],
  ['palette', () => motionEntrances.palette()],
  ['bar, top', () => motionEntrances.bar('top')],
  ['bar, bottom', () => motionEntrances.bar('bottom')],
  ['fold, its height', () => motionEntrances.fold()],
  ['fold, its width', () => motionEntrances.fold('width')],
  ['scrim', () => motionEntrances.scrim()],
]
const IN_EVERY_LOOK = MATERIALS.flatMap((material) => EVERY.map(([name, entrance]): [Material, string, () => MotionEntrance] => [material, name, entrance]))

const { easeExit, easeFast, easeSoft, ...springs } = motionTransitions
const timeOf = (transition?: Transition) => (transition as { duration?: number } | undefined)?.duration
const curveOf = (transition?: Transition) => (transition as { ease?: unknown } | undefined)?.ease

afterEach(() => {
  vi.unstubAllGlobals()
  applyMaterial('flat')
})

describe('how each role arrives and leaves', () => {
  it.each(IN_EVERY_LOOK)('moves on the tokens, faint first, and leaves on the curve of what leaves: %s, %s', (material, _, entranceOf) => {
    applyMaterial(material)
    const entrance = entranceOf()
    expect(entrance.initial.opacity).toBe(0)
    expect(entrance.animate.opacity).toBe(1)
    expect(entrance.exit.opacity).toBe(0)
    // A spring of the tokens', or a curve of theirs in a time of theirs.
    if (!Object.values(springs).includes(entrance.transition)) {
      expect([easeSoft, easeFast].map(curveOf)).toContain(curveOf(entrance.transition))
      expect([easeSoft, easeFast, easeExit].map(timeOf)).toContain(timeOf(entrance.transition))
    }
    expect(curveOf(entrance.exit.transition)).toBe(curveOf(easeExit))
    expect([easeExit, easeFast].map(timeOf)).toContain(timeOf(entrance.exit.transition))
  })

  it.each(IN_EVERY_LOOK)('travels a few pixels at most, and rests in its place: %s, %s', (material, _, entranceOf) => {
    applyMaterial(material)
    const { initial, animate, exit } = entranceOf()
    for (const target of [initial, exit]) {
      expect(Math.abs(Number(target.x ?? 0))).toBeLessThanOrEqual(16)
      expect(Math.abs(Number(target.y ?? 0))).toBeLessThanOrEqual(16)
      expect(Math.abs(Number(target.rotate ?? 0))).toBeLessThanOrEqual(3)
      expect(Math.abs(Number(target.scale ?? 1) - 1)).toBeLessThan(0.08)
      // What it moved is put back: a layer left with a shift, or turned, would stand beside its place.
      for (const key of ['x', 'y', 'rotate'] as const) if (target[key] !== undefined) expect(animate[key], key).toBe(0)
      if (target.scale !== undefined) expect(animate.scale).toBe(1)
    }
  })

  it('unfolds along one side alone, from nothing to what it holds, and folds back', () => {
    expect(motionEntrances.fold()).toMatchObject({ initial: { height: 0 }, animate: { height: 'auto' }, exit: { height: 0 } })
    expect(motionEntrances.fold('width')).toMatchObject({ initial: { width: 0 }, animate: { width: 'auto' }, exit: { width: 0 } })
    for (const target of Object.values(motionEntrances.fold())) expect(target).not.toHaveProperty('width')
  })

  it('fades a scrim, which neither moves nor grows', () => {
    const { initial, animate } = motionEntrances.scrim()
    expect(Object.keys(initial)).toEqual(['opacity'])
    expect(Object.keys(animate)).toEqual(['opacity'])
  })
})

describe('flat: the design’s own', () => {
  it('comes from its trigger, whichever side it is on', () => {
    expect(motionEntrances.floating('bottom').initial).toEqual({ opacity: 0, scale: 0.97, y: -4 })
    expect(motionEntrances.floating('top').initial).toMatchObject({ y: 4 })
    expect(motionEntrances.floating('right').initial).toMatchObject({ x: -4 })
    expect(motionEntrances.floating('left').initial).toMatchObject({ x: 4 })
    expect(motionEntrances.tooltip('top').initial).toMatchObject({ y: 2 })
    // Under its trigger, and over its field, unless told.
    expect(motionEntrances.floating()).toEqual(motionEntrances.floating('bottom'))
    expect(motionEntrances.tooltip()).toEqual(motionEntrances.tooltip('top'))
    expect(motionEntrances.floating().transition).toBe(motionTransitions.springSnappy)
    expect(motionEntrances.floating().exit).toEqual({ opacity: 0, scale: 0.98, transition: easeExit })
  })

  it('brings a bar from the edge it leaves by, a dialog more slowly, the palette as what floats', () => {
    expect(motionEntrances.bar('top')).toMatchObject({ initial: { y: -16 }, exit: { y: -8 } })
    expect(motionEntrances.bar()).toMatchObject({ initial: { y: 16 }, exit: { y: 8 } })
    expect(motionEntrances.dialog()).toMatchObject({ initial: { opacity: 0, scale: 0.97, y: 6 }, transition: motionTransitions.springGentle })
    expect(motionEntrances.palette()).toEqual(motionEntrances.floating('bottom'))
  })
})

describe('each look moves as what it is made of', () => {
  it('glass comes forward in its place, and a bar from its edge still', () => {
    applyMaterial('glass')
    for (const layer of [motionEntrances.floating('left'), motionEntrances.dialog(), motionEntrances.palette()]) {
      expect(layer.initial).toEqual({ opacity: 0, scale: 0.985 })
      expect(layer.exit).toEqual({ opacity: 0, scale: 0.99, transition: easeExit })
      expect(layer.transition).toBe(easeSoft)
    }
    expect(motionEntrances.bar('top')).toMatchObject({ initial: { scale: 0.985, y: -16 }, exit: { y: -8 } })
  })

  it('a sticker is put down from the upper right, whichever side it is on, and peeled off the same way, a little slower', () => {
    applyMaterial('sticker')
    for (const side of SIDES) expect(motionEntrances.floating(side).initial).toMatchObject({ x: 9, y: -12, rotate: 3 })
    const { initial, exit, transition } = motionEntrances.floating()
    expect(exit).toMatchObject({ x: initial.x, y: initial.y, rotate: initial.rotate, transition: { duration: 0.2 } })
    expect(transition).toBe(easeSoft)
    // As large as a dialog, a layer turns less: its corners go as far.
    for (const wide of [motionEntrances.dialog(), motionEntrances.palette()]) expect(wide.initial).toMatchObject({ rotate: 1 })
    expect(motionEntrances.bar('bottom')).toMatchObject({ initial: { x: 0, y: 16, rotate: 1 }, exit: { x: 0, y: 8, rotate: 1 } })
  })

  it('print is stamped, quicker than anything else comes, and only fades', () => {
    applyMaterial('print')
    for (const layer of [motionEntrances.floating(), motionEntrances.dialog(), motionEntrances.palette()]) {
      expect(layer.initial).toMatchObject({ scale: 1.07 })
      expect(layer.initial).not.toHaveProperty('y')
      expect(timeOf(layer.transition)).toBe(0.15)
      expect(layer.exit).toEqual({ opacity: 0, transition: easeExit })
    }
    expect(motionEntrances.bar('top')).toMatchObject({ initial: { y: -16 }, exit: { opacity: 0 } })
  })

  it('paper is put down whole, around its middle, wherever its component has it grow from', () => {
    for (const material of ['sticker', 'print'] as const) {
      applyMaterial(material)
      const { initial, animate } = motionEntrances.floating()
      for (const target of [initial, animate]) expect(target).toMatchObject({ originX: 0.5, originY: 0.5 })
    }
  })

  it('a tooltip, a fold and a scrim are the same in every look', () => {
    const same = () => [motionEntrances.tooltip('left'), motionEntrances.fold(), motionEntrances.scrim()]
    const flat = same()
    for (const material of MATERIALS) {
      applyMaterial(material)
      expect(same(), material).toEqual(flat)
    }
  })

  it('is the look’s shown as it is called, and flat where there is no document', () => {
    const opened = () => motionEntrances.floating().initial.scale
    applyMaterial('print')
    expect(opened()).toBe(1.07)
    applyMaterial('glass')
    expect(opened()).toBe(0.985)
    vi.stubGlobal('document', undefined)
    expect(opened()).toBe(0.97)
  })
})
