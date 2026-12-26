import { describe, expect, it } from 'vitest'

import { sweptTo } from './sweep.js'

const push = (x: number, y: number, vx = 0, vy = 0) => ({ offset: { x, y }, velocity: { x: vx, y: vy } })

describe('a toast let go of', () => {
  it('goes on sideways or to its edge, once far enough or fast enough, and comes back otherwise', () => {
    expect(sweptTo(push(80, 4), 'bottom')).toBe('right')
    expect(sweptTo(push(-80, 4), 'bottom')).toBe('left')
    expect(sweptTo(push(20, 4, 900), 'bottom')).toBe('right')
    expect(sweptTo(push(0, 80), 'bottom')).toBe('bottom')
    expect(sweptTo(push(0, -80), 'top')).toBe('top')
    // Not far, or thrown back the other way, or pushed into the page.
    expect(sweptTo(push(40, 0, 100), 'bottom')).toBeNull()
    expect(sweptTo(push(30, 0, -900), 'bottom')).toBeNull()
    expect(sweptTo(push(0, -80, 0, -900), 'bottom')).toBeNull()
  })
})
