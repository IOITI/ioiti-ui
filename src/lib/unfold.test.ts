import { afterEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { GLIDING_ATTRIBUTE } from './gliding-size.js'
import { foldAway, unfold } from './unfold.js'

const asked = fakeAnimations(null)

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-reduced-motion')
  document.body.replaceChildren()
})

/**
 * A frame and what is in it, laid out by hand since jsdom lays nothing out: a `column`, whose parts stand *gap* apart, or a
 * `row`, as tall as its tallest part.
 */
function frame(kind: 'column' | 'row', gap: number, ...heights: number[]) {
  const box = document.createElement('div')
  const parts = heights.map((height) => {
    const part = document.createElement('p')
    part.dataset.height = String(height)
    box.append(part)
    return part
  })
  document.body.append(box)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
    const held = [...element.children].map((each) => Number((each as HTMLElement).dataset.height))
    const height =
      element !== box ? Number((element as HTMLElement).dataset.height) : kind === 'row' ? Math.max(0, ...held) : held.reduce((sum, each) => sum + each, 0) + gap * Math.max(0, held.length - 1)
    const style = { display: 'block', height: `${height}px`, marginTop: '0px', paddingTop: '2px', paddingBottom: '2px', borderTopWidth: '0px', borderBottomWidth: '0px', opacity: '1' }
    return style as CSSStyleDeclaration
  })
  return parts
}

const SHUT = { paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px' }

describe('a message that comes into the flow of a page', () => {
  it('unfolds from nothing: no height, the gap that came with it taken back, in the time of a fold', () => {
    const [field, message, after] = frame('column', 8, 40, 16, 20)
    unfold(message)
    expect(asked.map(({ box, frames }) => ({ box, frames }))).toEqual([
      {
        box: message,
        frames: [
          { opacity: 0, height: '0px', marginTop: '-8px', ...SHUT },
          { opacity: '1', height: '16px', marginTop: '0px', paddingTop: '2px', paddingBottom: '2px', borderTopWidth: '0px', borderBottomWidth: '0px' },
        ],
      },
    ])
    expect(asked[0].options.duration).toBe(320)
    // Where it was, once measured without it.
    expect([...message.parentElement!.children]).toEqual([field, message, after])
    expect(message).toHaveAttribute(GLIDING_ATTRIBUTE)
    asked[0].end()
    expect(message).not.toHaveAttribute(GLIDING_ATTRIBUTE)
  })

  it('folds away quicker, held shut until it is taken out, and says so then', () => {
    const [, message] = frame('column', 8, 40, 16)
    const gone = vi.fn()
    foldAway(message, gone)
    expect(asked[0].frames[1]).toMatchObject({ opacity: 0, height: '0px', marginTop: '-8px' })
    expect(asked[0].options).toMatchObject({ duration: 150, fill: 'forwards' })
    expect(gone).not.toHaveBeenCalled()
    asked[0].end()
    expect(gone).toHaveBeenCalledOnce()
  })

  it('only fades where it takes no room, beside something taller, and unfolds by what it adds to a row', () => {
    const [, beside] = frame('row', 0, 32, 16)
    unfold(beside)
    expect(asked[0].frames).toEqual([{ opacity: 0 }, { opacity: '1' }])

    vi.restoreAllMocks()
    const [, taller] = frame('row', 0, 32, 40)
    unfold(taller)
    expect(asked[1].frames).toEqual([
      { opacity: 0, height: '32px' },
      { opacity: '1', height: '40px' },
    ])
  })

  it('only fades where motion is reduced', () => {
    const [, message] = frame('column', 8, 40, 16)
    document.documentElement.dataset.reducedMotion = 'always'
    unfold(message)
    expect(asked[0].frames).toEqual([{ opacity: 0 }, { opacity: '1' }])
  })

  it('goes on from where it was left', () => {
    const [, message] = frame('column', 8, 40, 16)
    const way = unfold(message)
    message.dataset.height = '9'
    const look = way?.leave()
    expect(asked[0].cancel).toHaveBeenCalled()
    expect(message).not.toHaveAttribute(GLIDING_ATTRIBUTE)
    expect(look).toMatchObject({ height: '9px' })
    unfold(message, look)
    expect(asked[1].frames[0]).toBe(look)
  })

  it('is simply there, or gone, in a page no one sees, and where nothing can be animated', () => {
    const [, message] = frame('column', 8, 40, 16)
    const gone = vi.fn()
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    expect(unfold(message)).toBeNull()
    expect(foldAway(message, gone)).toBeNull()
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    Reflect.deleteProperty(Element.prototype, 'animate')
    expect(unfold(message)).toBeNull()
    expect(foldAway(message, gone)).toBeNull()
    // Who asked lets it go, when it can.
    expect(gone).not.toHaveBeenCalled()
    expect(asked).toEqual([])
  })
})
