import { describe, expect, it } from 'vitest'

import { motionEntrances } from './motion-recipes.js'
import type { MotionEntrance } from './motion-recipes.js'
import { motionTransitions } from './motion-tokens.js'

const SIDES = ['top', 'bottom', 'left', 'right'] as const

/** Every entrance, by its name: each role on each side it may be on. */
const EVERY: [string, MotionEntrance][] = [
  ...SIDES.map((side): [string, MotionEntrance] => [`floating, ${side}`, motionEntrances.floating(side)]),
  ...SIDES.map((side): [string, MotionEntrance] => [`tooltip, ${side}`, motionEntrances.tooltip(side)]),
  ['dialog', motionEntrances.dialog()],
  ['bar, top', motionEntrances.bar('top')],
  ['bar, bottom', motionEntrances.bar('bottom')],
  ['fold, its height', motionEntrances.fold()],
  ['fold, its width', motionEntrances.fold('width')],
  ['scrim', motionEntrances.scrim()],
]

describe('how each role arrives and leaves', () => {
  it.each(EVERY)('moves on the tokens, faint first, and leaves quicker than it came: %s', (_, entrance) => {
    expect(entrance.initial.opacity).toBe(0)
    expect(entrance.animate.opacity).toBe(1)
    expect(entrance.exit.opacity).toBe(0)
    expect(Object.values(motionTransitions)).toContain(entrance.transition)
    expect(entrance.exit.transition).toBe(motionTransitions.easeExit)
  })

  it.each(EVERY)('travels a few pixels at most, and rests in its place: %s', (_, { initial, animate, exit }) => {
    for (const target of [initial, exit]) {
      expect(Math.abs(Number(target.x ?? 0))).toBeLessThanOrEqual(16)
      expect(Math.abs(Number(target.y ?? 0))).toBeLessThanOrEqual(16)
    }
    // What the entrance moved is put back: a layer left with a shift would stand beside its place.
    for (const key of ['x', 'y'] as const) if (initial[key] !== undefined) expect(animate[key]).toBe(0)
    if (initial.scale !== undefined) expect(animate.scale).toBe(1)
  })

  it('comes from its trigger, whichever side it is on', () => {
    expect(motionEntrances.floating('bottom').initial).toMatchObject({ y: -4 })
    expect(motionEntrances.floating('top').initial).toMatchObject({ y: 4 })
    expect(motionEntrances.floating('right').initial).toMatchObject({ x: -4 })
    expect(motionEntrances.floating('left').initial).toMatchObject({ x: 4 })
    expect(motionEntrances.tooltip('top').initial).toMatchObject({ y: 2 })
    // Under its trigger, and over its field, unless told.
    expect(motionEntrances.floating()).toEqual(motionEntrances.floating('bottom'))
    expect(motionEntrances.tooltip()).toEqual(motionEntrances.tooltip('top'))
  })

  it('brings a bar from the edge it leaves by', () => {
    expect(motionEntrances.bar('top')).toMatchObject({ initial: { y: -16 }, exit: { y: -8 } })
    expect(motionEntrances.bar()).toMatchObject({ initial: { y: 16 }, exit: { y: 8 } })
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
