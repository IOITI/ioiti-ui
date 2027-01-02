import { act, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CodeBlock } from '../components/CodeBlock.js'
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
      unobserve() {}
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

  describe('its first column', () => {
    // How wide each cell is, by what it says.
    const widths: Record<string, number> = { Week: 120, Result: 90, 'A heading over them all': 500, 'A name too long to stay': 200 }
    const Weeks = ({ first = 'Week', before = null }: { first?: string; before?: ReactNode }) => (
      <Table aria-label="Weeks">
        <tbody>
          {before}
          <tr>
            <td>
              <a href="#week">{first}</a>
            </td>
            <td>
              <button>Result</button>
            </td>
          </tr>
        </tbody>
      </Table>
    )
    beforeEach(() => {
      held = 600
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this instanceof HTMLTableCellElement ? (widths[this.textContent ?? ''] ?? 0) : 300 + bar
      })
    })

    it('stays in sight while the others scroll, as wide as it is, and no longer once the table fits', async () => {
      render(<Weeks />)
      await resize()
      expect(frame()).toHaveAttribute('data-first-stays')
      expect(frame().style.getPropertyValue('--first-column')).toBe('120px')
      held = 300
      await resize()
      expect(frame()).not.toHaveAttribute('data-first-stays')
      expect(frame().style.getPropertyValue('--first-column')).toBe('')
    })

    it('scrolls with the others where it would leave them no room to be read in', async () => {
      render(<Weeks first="A name too long to stay" />)
      await resize()
      expect(frame()).toHaveAttribute('data-more', 'end')
      expect(frame()).not.toHaveAttribute('data-first-stays')
    })

    it('is measured by a cell of its own, never by one over several columns', async () => {
      render(<Weeks before={<tr><th colSpan={2}>A heading over them all</th></tr>} />)
      await resize()
      expect(frame().style.getPropertyValue('--first-column')).toBe('120px')
    })

    it('scrolls where a cell stands over several rows: the first cell of those under it is another column’s', async () => {
      render(<Weeks before={<tr><td rowSpan={2}>Week</td><td>Result</td></tr>} />)
      await resize()
      expect(frame()).not.toHaveAttribute('data-first-stays')
    })

    it('hides no control the keys reach: one under it is brought past it, one in it is in sight already', async () => {
      render(<Weeks />)
      await resize()
      frame().scrollLeft = 200
      const [link, button] = [screen.getByRole('link', { name: 'Week' }), screen.getByRole('button', { name: 'Result' })]
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        return this === button ? new DOMRect(100, 0, 90, 20) : new DOMRect(0, 0, 300, 100)
      })
      for (const control of [link, button]) vi.spyOn(control, 'matches').mockImplementation((selector) => selector === ':focus-visible')
      fireEvent.focusIn(link)
      expect(frame().scrollLeft).toBe(200)
      fireEvent.focusIn(button)
      // It stood 20 px under the column that stays: those, and the 24 px of the fade.
      expect(frame().scrollLeft).toBe(156)
    })

    it('is one of a table alone: code that scrolls has none', async () => {
      render(<CodeBlock code={'x'.repeat(200)} language="text" />)
      await resize()
      expect(document.querySelector('[data-more]')).toBeInTheDocument()
      expect(document.querySelector('[data-first-stays]')).not.toBeInTheDocument()
    })
  })

  it('fades as wide as its controls are brought past', () => {
    const css = readFileSync('src/styles/finish.css', 'utf8')
    const fades = css.slice(css.indexOf('[data-more]:not(:focus-visible)'), css.indexOf('[data-more~="moved"]'))
    const widths = fades.match(/\b[1-9]\d*px/g)
    expect(new Set(widths)).toEqual(new Set(['24px']))
  })
})
