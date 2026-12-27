import { afterEach, describe, expect, it } from 'vitest'

import { footTaken } from './foot.js'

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
