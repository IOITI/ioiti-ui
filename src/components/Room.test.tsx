import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { Room } from './Room.js'

const asked = fakeAnimations(null)

// jsdom lays nothing out: each item 20 px high under the one before it, in the page or as it fades.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return this.tagName === 'LI' ? [...this.parentElement!.children].indexOf(this) * 20 : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20)
})
afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-reduced-motion')
})

const list = (...names: string[]) => (
  <Room as="ul" aria-label="Cities">
    {names.map((name) => (
      <li key={name} id={name}>
        {name}
        <input name="city" defaultValue={name} aria-label={`Of ${name}`} />
      </li>
    ))}
  </Room>
)
const cities = () => screen.getAllByRole('listitem').map((item) => item.textContent)
const of = (name: string) => asked.filter(({ box }) => box.textContent === name && box.tagName === 'LI')

describe('a list that makes room', () => {
  it('shows its items as they are at first, none of them moved', () => {
    render(list('Paris', 'Lyon'))
    expect(asked).toHaveLength(0)
  })

  it('fades in what comes as what is under it glides from where it was', () => {
    const { rerender } = render(list('Paris', 'Lyon'))
    rerender(list('Paris', 'Nantes', 'Lyon'))
    expect(cities()).toEqual(['Paris', 'Nantes', 'Lyon'])
    expect(of('Paris')).toHaveLength(0)
    expect(of('Nantes')[0].frames[0]).toMatchObject({ opacity: 0 })
    expect(of('Lyon')[0]).toMatchObject({ frames: [{ transform: 'translate(0px, -20px)' }, { transform: 'translate(0, 0)' }], options: { composite: 'add' } })
  })

  it('has let go of what goes at once: it only fades, out of reach, sent by no form', () => {
    const { container, rerender } = render(<form>{list('Paris', 'Nantes', 'Lyon')}</form>)
    rerender(<form>{list('Paris', 'Lyon')}</form>)
    expect(cities()).toEqual(['Paris', 'Lyon'])
    expect(new FormData(container.querySelector('form')!).getAll('city')).toEqual(['Paris', 'Lyon'])
    const gone = container.querySelector<HTMLElement>('[data-gone]')!
    expect(gone).toHaveTextContent('Nantes')
    expect(gone).toHaveAttribute('aria-hidden', 'true')
    expect(gone.inert).toBe(true)
    expect(gone.previousElementSibling).toBeNull()
    expect(gone.style.top).toBe('20px')
    expect(container.querySelector('#Nantes')).toBeNull()
    of('Nantes')[0].end()
    expect(container.querySelector('[data-gone]')).toBeNull()
  })

  it('keeps the view around it where it is as it closes up: it comes up with the list’s foot, not at once', async () => {
    const { container, rerender } = render(list('Paris', 'Nantes', 'Lyon'))
    const cities = screen.getByRole('list')
    cities.style.height = '60px'
    container.scrollTop = 300
    rerender(list('Paris', 'Lyon'))
    // As low as its items now, to be measured: the browser takes the view up with it.
    cities.style.height = '40px'
    container.scrollTop = 280
    await Promise.resolve()
    expect(asked.find(({ box, frames }) => box === cities && 'height' in frames[0])?.frames).toEqual([{ height: '60px' }, { height: '40px' }])
    expect(container.scrollTop).toBe(300)
  })

  it('takes an item back that comes again as it fades', () => {
    const { rerender } = render(list('Paris', 'Lyon'))
    rerender(list('Paris'))
    rerender(list('Paris', 'Lyon'))
    expect(cities()).toEqual(['Paris', 'Lyon'])
    expect(screen.getByRole('textbox', { name: 'Of Lyon' })).toBeInTheDocument()
  })

  it('draws another list, and a long one, at once', () => {
    const many = (from: number, count: number) => Array.from({ length: count }, (_, index) => `City ${from + index}`)
    const { rerender } = render(list('Paris'))
    rerender(list(...many(0, 8)))
    expect(asked).toHaveLength(0)
    rerender(list(...many(0, 60)))
    rerender(list(...many(1, 59)))
    expect(asked).toHaveLength(0)
  })

  it('gives the focus of an item that goes to the same control of the one in its place, then of the last', () => {
    const { rerender } = render(list('Paris', 'Nantes', 'Lyon'))
    screen.getByRole('textbox', { name: 'Of Nantes' }).focus()
    rerender(list('Paris', 'Lyon'))
    expect(screen.getByRole('textbox', { name: 'Of Lyon' })).toHaveFocus()
    rerender(list('Paris'))
    expect(screen.getByRole('textbox', { name: 'Of Paris' })).toHaveFocus()
  })

  it('gives the focus on, not the key that is still held: Enter takes one item away, however long it is down', () => {
    function Cities() {
      const [names, setNames] = useState(['Paris', 'Nantes', 'Lyon'])
      return (
        <Room as="ul">
          {names.map((name) => (
            <li key={name}>
              <button type="button" onClick={() => setNames((all) => all.filter((each) => each !== name))}>
                Remove {name}
              </button>
            </li>
          ))}
        </Room>
      )
    }
    render(<Cities />)
    const button = (name: string) => screen.getByRole('button', { name: `Remove ${name}` })
    /** Whether the browser goes on with it, pressing what has the focus. */
    const goesOn = (key: string, repeat = true) => fireEvent.keyDown(document.activeElement!, { key, repeat })
    button('Paris').focus()
    expect(goesOn('Enter', false)).toBe(true)
    fireEvent.click(button('Paris'))
    expect(button('Nantes')).toHaveFocus()
    expect([goesOn('Enter'), goesOn('Enter'), goesOn(' ')]).toEqual([false, false, false])
    // Another key pressed or let go of meanwhile, the Tab that led there: it is held all the same.
    fireEvent.keyUp(button('Nantes'), { key: 'Tab' })
    fireEvent.keyDown(button('Nantes'), { key: 'Shift' })
    expect(goesOn('Enter')).toBe(false)
    // What moves goes on, held as it is.
    expect(goesOn('ArrowDown')).toBe(true)
    // Let go of, the next press is its own, however long.
    fireEvent.keyUp(button('Nantes'), { key: 'Enter' })
    expect([goesOn('Enter', false), goesOn('Enter')]).toEqual([true, true])
  })

  it('only fades in what comes where motion is reduced', () => {
    document.documentElement.setAttribute('data-reduced-motion', 'always')
    const { container, rerender } = render(list('Paris', 'Nantes'))
    rerender(list('Lyon', 'Nantes'))
    expect(asked).toHaveLength(1)
    expect(asked[0].frames[0]).toEqual({ opacity: 0 })
    expect(container.querySelector('[data-gone]')).toBeNull()
  })
})
