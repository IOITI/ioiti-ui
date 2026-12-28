import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { footTaken, leftToFields, useSticksAtFoot } from './foot.js'

afterEach(() => document.body.replaceChildren())

/** A bar 60px high at the foot of a page that scrolls, its padding as given. */
function barIn(page: string, bar: string) {
  document.body.innerHTML = `<main style="overflow-y: auto; ${page}"><div id="bar" style="${bar}"></div></main>`
  const element = document.getElementById('bar')!
  Object.defineProperty(element, 'offsetHeight', { value: 60 })
  return element
}

describe('what a bar takes of the foot of the page', () => {
  it('is its height and what is left under it', () => {
    expect(footTaken(barIn('', 'position: fixed; bottom: 24px'))).toBe(84)
  })

  it('is the page’s own padding too, above which what sticks stands', () => {
    expect(footTaken(barIn('padding-bottom: 72px', 'position: sticky; bottom: 16px'))).toBe(148)
    // What is held to the window, or to the shell, knows nothing of it.
    expect(footTaken(barIn('padding-bottom: 72px', 'position: absolute; bottom: 16px'))).toBe(76)
  })

  it('is a bar of 56px, 16 from the foot, as long as nothing can be read', () => {
    expect(footTaken(null)).toBe(72)
    expect(footTaken(barIn('', 'position: sticky'))).toBe(76)
  })
})

describe('what sticks to the foot of a page under the bar of a phone', () => {
  /** What sticks in *frame*, <main> saying how high the bar over its foot is. */
  function sticksIn(frame: string, shown = true) {
    document.body.innerHTML = `<main style="--page-foot: 72px"><div style="${frame}"><div id="bar"></div></div></main>`
    const element = document.getElementById('bar')!
    renderHook(() => useSticksAtFoot({ current: element }, shown))
    return element.style.getPropertyValue('--page-foot')
  }

  it('stands above it where the window scrolls it', () => {
    expect(sticksIn('')).toBe('')
  })

  it('knows nothing of it in a frame of the page’s own, whose foot no bar covers', () => {
    expect(sticksIn('overflow-y: auto')).toBe('0px')
    expect(sticksIn('overflow-y: auto', false)).toBe('')
  })
})

describe('what the toasts leave to what is written in', () => {
  /** A window of a phone, its bar 72 px over its foot. */
  const foot = { left: 195, bottom: 844 }
  const phone = { lift: 72, above: 0 }
  const field = (top: number, bottom: number, left = 16, right = 374) =>
    ({ getBoundingClientRect: () => ({ top, bottom, left, right, width: right - left }) }) as HTMLElement

  it('is all that is under its top, held at the foot: they stand above it, however tall it has grown', () => {
    expect(leftToFields([field(600, 756)], foot, phone)).toBe(244)
    expect(leftToFields([field(480, 756)], foot, phone)).toBe(364)
  })

  it('is nothing where they are not over it: higher up, beside them, not drawn, or none', () => {
    // On a short page, it is under its words: they stay at the foot, under it.
    expect(leftToFields([field(300, 460)], foot, phone)).toBe(0)
    expect(leftToFields([field(860, 1016)], foot, phone)).toBe(0)
    // In a sheet at the side of a wide window.
    expect(leftToFields([field(600, 780, 900, 1260)], { left: 640, bottom: 800 }, { lift: 0, above: 0 })).toBe(0)
    expect(leftToFields([field(0, 0, 0, 0)], foot, phone)).toBe(0)
    expect(leftToFields([], foot, phone)).toBe(0)
  })

  it('counts what undoes a removal, over which a toast stands', () => {
    expect(leftToFields([field(400, 580)], foot, phone)).toBe(0)
    expect(leftToFields([field(400, 580)], foot, { lift: 72, above: 90 })).toBe(444)
  })

  it('clears one above another, whichever came first', () => {
    const [low, high] = [field(600, 756), field(420, 560)]
    expect(leftToFields([high, low], foot, phone)).toBe(424)
    expect(leftToFields([low, high], foot, phone)).toBe(424)
  })

  it('never sends a toast out of the window by its top', () => {
    // A phone on its side, the field ten lines tall.
    expect(leftToFields([field(20, 302)], { left: 422, bottom: 390 }, phone)).toBe(230)
    expect(leftToFields([field(0, 150)], { left: 422, bottom: 150 }, phone)).toBe(0)
  })
})
