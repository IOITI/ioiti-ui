import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { landOn, markLanded } from './land.js'
import { applyReducedMotion } from './motion.js'

const asked: ScrollIntoViewOptions[] = []

/** jsdom lays nothing out: an element as tall as said, in a frame that scrolls and shows 600 px of what it holds. */
function part(height: number, tag = 'section'): HTMLElement {
  const frame = document.createElement('div')
  frame.style.overflowY = 'auto'
  Object.defineProperties(frame, { clientHeight: { value: 600 }, scrollHeight: { value: 4000 } })
  const element = document.createElement(tag)
  element.getBoundingClientRect = () => ({ height }) as DOMRect
  const table = tag === 'tr' ? document.createElement('tbody') : document.createElement('div')
  table.append(element)
  frame.append(table)
  document.body.append(frame)
  return element
}

beforeEach(() => {
  asked.length = 0
  Element.prototype.scrollIntoView = (options) => void asked.push(options as ScrollIntoViewOptions)
})

afterEach(() => {
  delete (Element.prototype as Partial<Element>).scrollIntoView
  applyReducedMotion('user')
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('landing on a part of a page', () => {
  it('brings it to the middle of its frame, smoothly, and marks it', () => {
    const day = part(80)
    landOn(day)
    expect(asked).toEqual([{ block: 'center', inline: 'nearest', behavior: 'smooth' }])
    expect(day).toHaveAttribute('data-landed')
  })

  it('brings one taller than half its frame to its top, and does not outline most of what one sees', () => {
    const report = part(301)
    landOn(report)
    expect(asked).toEqual([{ block: 'start', inline: 'nearest', behavior: 'smooth' }])
    expect(report).not.toHaveAttribute('data-landed')
    const half = part(300)
    markLanded(half)
    expect(half).toHaveAttribute('data-landed')
  })

  it('measures it against the window where nothing around it scrolls', () => {
    const element = part(window.innerHeight / 2 + 1)
    element.closest<HTMLElement>('[style]')!.style.overflowY = 'visible'
    markLanded(element)
    expect(element).not.toHaveAttribute('data-landed')
  })

  it('goes as it is told to, but never glides where motion is reduced', () => {
    const row = part(40, 'tr')
    landOn(row, { block: 'nearest', behavior: 'instant' })
    applyReducedMotion('always')
    landOn(row, { behavior: 'smooth' })
    expect(asked).toEqual([
      { block: 'nearest', inline: 'nearest', behavior: 'instant' },
      { block: 'center', inline: 'nearest', behavior: 'instant' },
    ])
    // A fade: it stays.
    expect(row).toHaveAttribute('data-landed')
  })

  it('is outlined along the corners of what it holds, where it only holds one box', () => {
    const at = (element: Element, top: number, bottom: number) =>
      (element.getBoundingClientRect = () => ({ top, bottom, left: 0, right: 400, height: bottom - top }) as DOMRect)
    const holding = (count: number, bottom = 80) => {
      const place = part(80, 'div')
      at(place, 0, 80)
      for (let index = 0; index < count; index += 1) at(place.appendChild(document.createElement('section')), 0, bottom)
      return place
    }
    const landed = (place: HTMLElement) => (markLanded(place), place.getAttribute('data-landed'))
    expect(landed(holding(1))).toBe('inner')
    // More than one, or one that leaves it some room: the place is what one sees.
    expect(landed(holding(2))).toBe('')
    expect(landed(holding(1, 60))).toBe('')
    // Corners of its own: its outline has them.
    const rounded = holding(1)
    rounded.style.borderTopLeftRadius = '12px'
    expect(landed(rounded)).toBe('')
  })

  it('does nothing for a part that is not there', () => {
    landOn(null)
    landOn(document.getElementById('nowhere'))
    expect(asked).toEqual([])
  })

  it('waits for the page to be looked at: a link opened in another tab marks its part once one is there', () => {
    let hidden = true
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
    const day = part(80)
    const gone = part(80)
    markLanded(day)
    markLanded(gone)()
    expect(day).not.toHaveAttribute('data-landed')
    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    expect(day).toHaveAttribute('data-landed')
    expect(gone).not.toHaveAttribute('data-landed')
  })
})
