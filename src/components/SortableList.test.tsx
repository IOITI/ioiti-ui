import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { movedTo, placeAt, placeIn } from '../lib/sorting.js'
import { IoitiProvider } from './IoitiProvider.js'
import { SortableList } from './SortableList.js'

const NAMES = ['Orders', 'Returns', 'Stock', 'Visits']
const asItem = (name: string) => name.toLowerCase()
const shown = () => screen.getAllByRole('listitem').map((item) => item.textContent)
const list = (props = {}) => (
  <SortableList label="Columns" defaultValue={NAMES} getKey={asItem} getName={(name) => name} {...props}>
    {(name: string) => name}
  </SortableList>
)

/** Items 40 px high and 4 apart, which jsdom lays nowhere; one moved by its style is where that says. */
function layOut() {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const at = this.tagName === 'LI' && this.parentElement ? [...this.parentElement.children].indexOf(this) : 0
    const moved = Number(/translateY\((-?[\d.]+)px\)/.exec((this as HTMLElement).style.transform)?.[1] ?? 0)
    return new DOMRect(0, at * 44 + moved, 200, this.tagName === 'OL' ? 172 : 40)
  })
}
afterEach(() => vi.restoreAllMocks())

const pointer = { pointerId: 1, isPrimary: true, button: 0 }

describe('SortableList', () => {
  it('moves an item by its grip’s keys, keeps the focus on it and says its place', async () => {
    const onChange = vi.fn()
    const { container } = render(list({ onChange }))
    const grip = screen.getByRole('button', { name: 'Move Orders' })
    act(() => grip.focus())
    await userEvent.keyboard('{ArrowDown}')
    expect(shown()).toEqual(['Returns', 'Orders', 'Stock', 'Visits'])
    expect(onChange).toHaveBeenLastCalledWith(['Returns', 'Orders', 'Stock', 'Visits'])
    expect(grip).toHaveFocus()
    await waitFor(() => expect(document.querySelector('[data-ioiti-announcer="polite"]')).toHaveTextContent('Orders, 2 of 4'))
    await userEvent.keyboard('{End}')
    expect(shown()).toEqual(['Returns', 'Stock', 'Visits', 'Orders'])
    await userEvent.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenCalledTimes(2)
    await userEvent.keyboard('{Home}{ArrowUp}')
    expect(shown()).toEqual(NAMES)
    await expectAccessible(container)
  })

  it('is dragged by its grip, the others making room, and gives the order once let go of', () => {
    layOut()
    const onChange = vi.fn()
    render(list({ onChange }))
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move Orders' }), { ...pointer, clientY: 20 })
    fireEvent.pointerMove(window, { ...pointer, clientY: 20 + 95 })
    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => item.style.transform)).toEqual(['translateY(95px)', 'translateY(-44px)', 'translateY(-44px)', ''])
    expect(items[0]).toHaveAttribute('data-held')
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.pointerUp(window, pointer)
    expect(shown()).toEqual(['Returns', 'Stock', 'Orders', 'Visits'])
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['Returns', 'Stock', 'Orders', 'Visits'])
    expect(items.map((item) => item.style.transform)).toEqual(['', '', '', ''])
  })

  it('goes beside what it was put beside where the list has changed meanwhile, and nowhere once it is gone', () => {
    layOut()
    const onChange = vi.fn()
    const held = (value: string[]) => list({ value, defaultValue: undefined, onChange })
    const { rerender } = render(held(NAMES))
    const drop = (meanwhile: string[]) => {
      fireEvent.pointerDown(screen.getByRole('button', { name: 'Move Orders' }), { ...pointer, clientY: 20 })
      fireEvent.pointerMove(window, { ...pointer, clientY: 20 + 95 })
      // Read again by the page: between Stock and Visits, the hand does not know of it.
      rerender(held(meanwhile))
      fireEvent.pointerUp(window, pointer)
    }
    drop(['Orders', 'Stock', 'Visits', 'Zones'])
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['Stock', 'Orders', 'Visits', 'Zones'])
    rerender(held(NAMES))
    drop(['Returns', 'Stock', 'Visits'])
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(shown()).toEqual(['Returns', 'Stock', 'Visits'])
  })

  it('is put back by Escape, which a dialog around it does not hear', () => {
    layOut()
    const [onChange, onKeyDown] = [vi.fn(), vi.fn()]
    render(<div onKeyDown={onKeyDown}>{list({ onChange })}</div>)
    const grip = screen.getByRole('button', { name: 'Move Stock' })
    fireEvent.pointerDown(grip, { ...pointer, clientY: 100 })
    fireEvent.pointerMove(window, { ...pointer, clientY: 10 })
    fireEvent.keyDown(grip, { key: 'Escape' })
    fireEvent.pointerUp(window, pointer)
    expect(shown()).toEqual(NAMES)
    expect([onChange.mock.calls.length, onKeyDown.mock.calls.length]).toEqual([0, 0])
  })

  it('sends its order with a form, holds the page’s own, and moves nothing disabled', async () => {
    const { container, rerender } = render(<form>{list({ value: NAMES, defaultValue: undefined, name: 'column' })}</form>)
    const sent = () => new FormData(container.querySelector('form')!).getAll('column')
    act(() => screen.getByRole('button', { name: 'Move Orders' }).focus())
    await userEvent.keyboard('{ArrowDown}')
    expect(sent()).toEqual(['orders', 'returns', 'stock', 'visits'])
    rerender(<form>{list({ value: [...NAMES].reverse(), defaultValue: undefined, name: 'column' })}</form>)
    expect(sent()).toEqual(['visits', 'stock', 'returns', 'orders'])
    rerender(<form>{list({ value: NAMES, defaultValue: undefined, name: 'column', disabled: true })}</form>)
    expect(screen.getByRole('button', { name: 'Move Orders' })).toBeDisabled()
    expect(sent()).toEqual([])
  })

  it('speaks French', () => {
    render(<IoitiProvider locale="fr-FR" messages={fr}>{list()}</IoitiProvider>)
    expect(screen.getByRole('button', { name: 'Déplacer « Orders »' })).toHaveAccessibleDescription(/^Les flèches/)
  })
})

describe('where the item in the hand goes', () => {
  it('is past each it has gone beyond the middle of, whatever their heights', () => {
    const items = [{ top: 0, height: 40 }, { top: 44, height: 80 }, { top: 128, height: 40 }]
    expect(placeAt(items, 0, 39)).toBe(0)
    expect(placeAt(items, 0, 41)).toBe(1)
    expect(placeAt(items, 0, 128)).toBe(2)
    expect(placeAt(items, 2, 65)).toBe(1)
    expect(placeAt(items, 2, 10)).toBe(0)
    expect(movedTo(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
  })

  it('is beside what it was put beside in a list that changed: after the one before it, else before the one after', () => {
    // "a" put between "c" and "d".
    const order = ['b', 'c', 'a', 'd']
    expect(placeIn(['a', 'b', 'c', 'd'], order, 2)).toBe(2)
    expect(placeIn(['a', 'c', 'd'], order, 2)).toBe(1)
    expect(placeIn(['a', 'b', 'new', 'd'], order, 2)).toBe(1)
    expect(placeIn(['new', 'a', 'd'], order, 2)).toBe(1)
    // None of them is left: where it is.
    expect(placeIn(['new', 'a', 'other'], order, 2)).toBe(1)
  })
})
