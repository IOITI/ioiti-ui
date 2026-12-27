import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { endGlide, GLIDING_ATTRIBUTE, glideSize, heightToCome, onMeasured, sizeOf, viewsAround } from './gliding-size.js'

/** What a browser was asked to move: jsdom, which draws nothing, has no `animate`. */
const asked: { box: Element; frames: Keyframe[]; glide: { cancel: ReturnType<typeof vi.fn>; onfinish: (() => void) | null } }[] = []

beforeEach(() => {
  asked.length = 0
  Element.prototype.animate = function (this: Element, frames: Keyframe[]) {
    const glide = { cancel: vi.fn(), onfinish: null }
    asked.push({ box: this, frames, glide })
    return glide as unknown as Animation
  } as Element['animate']
})

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'animate')
  document.documentElement.removeAttribute('data-reduced-motion')
  document.body.replaceChildren()
})

/** A box of a width, or a height, in the page. */
function box(style: Partial<CSSStyleDeclaration>) {
  const element = document.createElement('div')
  Object.assign(element.style, style)
  document.body.append(element)
  return element
}

/** A change of the page: a size read, the change made, the glide asked for. */
function change(element: HTMLElement, side: 'width' | 'height', to: string) {
  const from = sizeOf(element, side)
  element.style[side] = to
  glideSize(element, side, from)
}

const settled = () => Promise.resolve()

describe('a box that glides to its size', () => {
  it('goes from the size it had to the one it has now, marked on its way, and keeps nothing of it', async () => {
    const element = box({ width: '60px' })
    change(element, 'width', '92px')
    expect(asked).toEqual([])
    await settled()
    expect(asked.map(({ frames }) => frames)).toEqual([[{ width: '60px' }, { width: '92px' }]])
    expect(element).toHaveAttribute(GLIDING_ATTRIBUTE)
    asked[0].glide.onfinish?.()
    expect(element).not.toHaveAttribute(GLIDING_ATTRIBUTE)
  })

  it('goes on from where it is when it changes again on its way', async () => {
    const element = box({ height: '100px' })
    change(element, 'height', '200px')
    await settled()
    // Half of its way: what a browser says its height is.
    element.style.height = '150px'
    const from = sizeOf(element, 'height')
    element.style.height = '40px'
    glideSize(element, 'height', from)
    await settled()
    expect(asked[0].glide.cancel).toHaveBeenCalled()
    expect(asked[1].frames).toEqual([{ height: '150px' }, { height: '40px' }])
  })

  it('takes what stands at its foot with its edge', async () => {
    const [element, foot] = [box({ height: '120px' }), box({})]
    const from = sizeOf(element, 'height')
    element.style.height = '200px'
    glideSize(element, 'height', from, { foot, delay: 40 })
    await settled()
    // Drawn 80 pixels higher than its place, where the edge still is; then it goes down with it.
    expect(asked.map(({ box, frames }) => [box, frames])).toEqual([
      [element, [{ height: '120px' }, { height: '200px' }]],
      [foot, [{ top: '-80px' }, { top: '0px' }]],
    ])
    endGlide(element)
    expect(asked[1].glide.cancel).toHaveBeenCalled()
  })

  it('tells the layer it is in how much higher that will be', async () => {
    const [layer, element] = [box({}), box({ height: '120px' })]
    layer.append(element)
    change(element, 'height', '200px')
    await settled()
    // A quarter of its way.
    element.style.height = '140px'
    expect(heightToCome(layer)).toBe(60)
    element.style.height = '200px'
    endGlide(element)
    expect(heightToCome(layer)).toBe(0)
  })

  it('tells who asked by how much boxes were measured lower, once for those that change together, whether they glide or not', async () => {
    const seen: string[] = []
    const leave = onMeasured((less) => seen.push(`${less} px, ${asked.length} moved`))
    change(box({ height: '120px' }), 'height', '80px')
    change(box({ height: '120px' }), 'height', '100px')
    change(box({ height: '120px' }), 'height', '200px')
    expect(seen).toEqual([])
    await settled()
    // On their way by then: at the size they had.
    expect(seen).toEqual(['60 px, 3 moved'])
    document.documentElement.setAttribute('data-reduced-motion', 'always')
    change(box({ height: '120px' }), 'height', '80px')
    await settled()
    expect(seen).toEqual(['60 px, 3 moved', '40 px, 3 moved'])
    document.documentElement.removeAttribute('data-reduced-motion')
    seen.length = 0

    // A field made one line high for a moment, to read what it holds, is as high as before, or higher.
    glideSize(box({ height: '120px' }), 'height', 120, { least: 20 })
    await settled()
    glideSize(box({ height: '140px' }), 'height', 120, { least: 20 })
    await settled()
    expect(seen).toEqual(['100 px, 3 moved', '100 px, 4 moved'])
    seen.length = 0

    // Nothing lower, nothing to tell.
    change(box({ height: '120px' }), 'height', '200px')
    change(box({ height: '120px' }), 'height', '120px')
    change(box({ width: '120px' }), 'width', '80px')
    glideSize(box({}), 'height', Number.NaN)
    await settled()
    leave()
    change(box({ height: '120px' }), 'height', '80px')
    await settled()
    expect(seen).toEqual([])
  })

  it('puts the views around it back where they were, for them to come up with its edge', async () => {
    const element = box({ height: '120px' })
    const [frame, still] = [document.createElement('div'), document.createElement('div')]
    document.body.append(frame)
    frame.append(still)
    still.append(element)
    // None of them scrolled: nothing to put back.
    expect(viewsAround(element)).toBeUndefined()
    // At the foot of what it scrolls.
    for (const [side, size] of [['scrollHeight', 900], ['clientHeight', 400]] as const) Object.defineProperty(frame, side, { value: size })
    frame.scrollTop = 500
    const views = viewsAround(element)
    const told: number[] = []
    const leave = onMeasured(() => told.push(frame.scrollTop))
    element.style.height = '80px'
    glideSize(element, 'height', 120, { views })
    // Measured at its new height, it takes the view up with it.
    frame.scrollTop = 460
    await settled()
    expect(frame.scrollTop).toBe(500)
    expect(still.scrollTop).toBe(0)
    // Before what follows its end is told.
    expect(told).toEqual([500])
    leave()

    // Moved by a script since, further down or up, it stays there.
    for (const top of [700, 100]) {
      glideSize(element, 'height', 120, { views })
      frame.scrollTop = top
      await settled()
      expect(frame.scrollTop).toBe(top)
    }
  })

  it('stays where it is for less than a pixel, and for a size no one can read', async () => {
    change(box({ width: '60px' }), 'width', '60.4px')
    glideSize(box({}), 'width', Number.NaN)
    await settled()
    expect(asked).toEqual([])
  })

  it('is at its size at once where motion is reduced, and where a whole page of them changes', async () => {
    document.documentElement.dataset.reducedMotion = 'always'
    change(box({ width: '60px' }), 'width', '92px')
    await settled()
    expect(asked).toEqual([])

    document.documentElement.removeAttribute('data-reduced-motion')
    for (let index = 0; index < 13; index++) change(box({ width: '60px' }), 'width', '92px')
    await settled()
    expect(asked).toEqual([])
    for (let index = 0; index < 12; index++) change(box({ width: '60px' }), 'width', '92px')
    await settled()
    expect(asked).toHaveLength(12)
  })

  it('is left alone once it is gone, and stopped when told', async () => {
    const gone = box({ width: '60px' })
    change(gone, 'width', '92px')
    gone.remove()
    await settled()
    expect(asked).toEqual([])

    const element = box({ width: '60px' })
    change(element, 'width', '92px')
    await settled()
    endGlide(element)
    expect(asked[0].glide.cancel).toHaveBeenCalled()
    expect(element).not.toHaveAttribute(GLIDING_ATTRIBUTE)
  })
})
