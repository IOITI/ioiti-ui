import { act, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Table } from '../components/Table.js'

// jsdom lays nothing out: a frame that shows 300 px of what the test says it holds, a scrollbar beside it or not.
let [held, bar] = [300, 0]
let sized: (() => void)[] = []

beforeEach(() => {
  ;[held, bar] = [300, 0]
  sized = []
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => 300 + bar)
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(() => held)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(tell: () => void) {
        sized.push(tell)
      }
      observe() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const frame = () => screen.getByRole('table').parentElement!
/** What the browser tells, of a size that changed. */
const told = () => act(() => sized.forEach((tell) => tell()))
/** And the frame after it, when what follows the first is answered. */
const resize = async () => {
  told()
  await act(() => new Promise<void>((done) => requestAnimationFrame(() => done())))
}
const scrollTo = (left: number) => {
  frame().scrollLeft = left
  fireEvent.scroll(frame())
}
const Wide = () => (
  <Table aria-label="Orders">
    <tbody>
      <tr>
        <td>
          <button>one</button>
        </td>
      </tr>
    </tbody>
  </Table>
)

describe('a table wider than its room', () => {
  it('says on which side there is more, as it is drawn and as it scrolls', async () => {
    held = 500
    render(<Wide />)
    await resize()
    // As it is drawn, not in a fade of its own.
    expect(frame()).toHaveAttribute('data-more', 'end')
    scrollTo(80)
    expect(frame()).toHaveAttribute('data-more', 'start end moved')
    scrollTo(200)
    expect(frame()).toHaveAttribute('data-more', 'start moved')
    scrollTo(0)
    expect(frame()).toHaveAttribute('data-more', 'end moved')
  })

  it('says nothing once it fits, nor for a pixel its width is rounded to', async () => {
    held = 301
    render(<Wide />)
    await resize()
    expect(frame()).not.toHaveAttribute('data-more')
    held = 500
    await resize()
    expect(frame()).toHaveAttribute('data-more', 'end')
    held = 300
    await resize()
    expect(frame()).not.toHaveAttribute('data-more')
  })

  it('answers at once as it is drawn, then a frame after each change: any sooner, Safari tells the page of an error', async () => {
    held = 500
    const { unmount } = render(<Wide />)
    told()
    expect(frame()).toHaveAttribute('data-more', 'end')
    // A font come late: what it holds fits.
    held = 300
    told()
    expect(frame()).toHaveAttribute('data-more', 'end')
    await resize()
    expect(frame()).not.toHaveAttribute('data-more')
    // Gone before its frame: nothing is written any more.
    const gone = frame()
    held = 500
    told()
    unmount()
    await act(() => new Promise<void>((done) => requestAnimationFrame(() => done())))
    expect(gone).not.toHaveAttribute('data-more')
  })

  it('leaves its scrollbar whole: how wide it is, said beside it', async () => {
    ;[held, bar] = [500, 6]
    render(<Wide />)
    await resize()
    expect(frame().style.getPropertyValue('--more-bar')).toBe('6px')
    bar = 0
    await resize()
    expect(frame().style.getPropertyValue('--more-bar')).toBe('')
  })

  it('brings a control the keys reach past the fade, its focus ring with it', async () => {
    held = 900
    render(<Wide />)
    await resize()
    const button = screen.getByRole('button', { name: 'one' })
    let at = new DOMRect(250, 0, 90, 20)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this === button ? at : new DOMRect(0, 0, 300, 100)
    })
    vi.spyOn(button, 'matches').mockImplementation((selector) => selector === ':focus-visible')
    fireEvent.focusIn(button)
    // Its end was 40 px past the edge: that, and the 24 px of the fade.
    expect(frame().scrollLeft).toBe(64)
    at = new DOMRect(10, 0, 90, 20)
    fireEvent.focusIn(button)
    expect(frame().scrollLeft).toBe(50)
    // Pressed with a pointer, nothing moves under it.
    vi.spyOn(button, 'matches').mockReturnValue(false)
    fireEvent.focusIn(button)
    expect(frame().scrollLeft).toBe(50)
  })

  it('fades as wide as its controls are brought past', () => {
    const css = readFileSync('src/styles/finish.css', 'utf8')
    const widths = css.slice(css.indexOf('[data-more]:not(:focus-visible)')).match(/\b[1-9]\d*px/g)
    expect(new Set(widths)).toEqual(new Set(['24px']))
  })
})
