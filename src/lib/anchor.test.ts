import { describe, expect, it } from 'vitest'

import { focusables, placeBeside } from './anchor.js'

const VIEW = { width: 1000, height: 800 }
const rect = (left: number, top: number, width = 100, height = 32) => ({ left, top, width, height, right: left + width, bottom: top + height })

describe('a layer placed beside what opened it', () => {
  it('opens on its side, aligned to its start', () => {
    expect(placeBeside(rect(200, 100), { width: 240, height: 300 }, 'bottom', 'start', 6, VIEW)).toEqual({
      side: 'bottom',
      top: 138,
      left: 200,
      maxHeight: 800 - 132 - 8 - 6,
    })
  })

  it('opens on the other side where there is more room', () => {
    const place = placeBeside(rect(200, 700), { width: 240, height: 300 }, 'bottom', 'start', 6, VIEW)
    expect(place.side).toBe('top')
    expect(place.top).toBe(700 - 6 - 300)
  })

  it('goes at once to the side it will rest on, its height on its way there', () => {
    // It grows from 100 pixels to 300: room for the one under its trigger, not for the other.
    const place = placeBeside(rect(200, 500), { width: 240, height: 100, rest: 300 }, 'bottom', 'start', 6, VIEW)
    expect(place.side).toBe('top')
    // Its foot against its trigger, as high as it is by now.
    expect(place.top).toBe(500 - 6 - 100)
  })

  it('stays on its side, scrolling, where the other has less room still', () => {
    const place = placeBeside(rect(200, 500), { width: 240, height: 600 }, 'bottom', 'start', 6, VIEW)
    expect(place.side).toBe('top')
    expect(place.maxHeight).toBe(500 - 8 - 6)
  })

  it('keeps within the window', () => {
    expect(placeBeside(rect(900, 100), { width: 240, height: 100 }, 'bottom', 'start', 6, VIEW).left).toBe(1000 - 240 - 8)
    expect(placeBeside(rect(900, 100), { width: 240, height: 100 }, 'bottom', 'end', 6, VIEW).left).toBe(1000 - 240 - 8)
  })

  it('opens at a point (a context menu)', () => {
    const point = { left: 300, right: 300, top: 400, bottom: 400, width: 0, height: 0 }
    expect(placeBeside(point, { width: 200, height: 160 }, 'bottom', 'start', 2, VIEW)).toMatchObject({ top: 402, left: 300 })
  })
})

describe('the stops of the keyboard in a layer', () => {
  it('count a group of radios once, as Tab goes: its checked radio, or its first while none is', () => {
    const root = document.createElement('div')
    root.innerHTML = `
      <button>Before</button>
      <input type="radio" name="accent" value="neutral"><input type="radio" name="accent" value="violet" checked>
      <input type="radio" name="material" value="flat"><input type="radio" name="material" value="glass">
      <input type="radio" value="alone">
      <button tabindex="-1">Skipped</button>
      <button>After</button>`
    expect(focusables(root).map((element) => element.getAttribute('value') ?? element.textContent)).toEqual([
      'Before',
      'violet',
      'flat',
      'alone',
      'After',
    ])
  })
})
