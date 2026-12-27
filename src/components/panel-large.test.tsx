import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useEffect, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { fakeAnimations } from '../test/animations.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import { Panel } from './Panel.js'
import type { PanelProps } from './Panel.js'
import { Dialog } from './ui/settle-modal.js'

const orders = (props: Partial<PanelProps> = {}) => (
  <Panel title="Orders" expandable {...props}>
    <input aria-label="Note" />
  </Panel>
)
const panel = () => screen.getByRole('heading', { name: 'Orders' }).closest('section')!
/** What keeps its place in the page while it is over it. */
const place = () => panel().nextElementSibling as HTMLElement | null

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-reduced-motion')
})

describe('a panel made large', () => {
  it('has a button for it only where it is expandable, named by its title', () => {
    const { rerender } = render(orders({ expandable: false }))
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    rerender(orders({ action: <a href="#all">All</a> }))
    const button = screen.getByRole('button', { name: 'Enlarge Orders' })
    // The last of its header, after its action.
    expect(button.closest('header')!.textContent).toMatch(/All/)
    expect(screen.getByRole('link').compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    rerender(
      <Panel expandable aria-label="x">
        <p>…</p>
      </Panel>,
    )
    expect(screen.getByRole('button', { name: 'Enlarge' })).toBeInTheDocument()
  })

  it('is the same panel, over the page: a dialog named by its title, nothing in it made again', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()
    const mounted = vi.fn()
    function Held() {
      useEffect(() => mounted(), [])
      return <input aria-label="Note" />
    }
    const { container } = render(
      <div>
        <Panel title="Orders" expandable className="lg:col-span-2" onExpandedChange={onExpandedChange}>
          <Held />
        </Panel>
        <p>after</p>
      </div>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'to check')
    const [before, field] = [panel(), screen.getByRole('textbox', { name: 'Note' })]

    await user.click(screen.getByRole('button', { name: 'Enlarge Orders' }))

    expect(screen.getByRole('dialog', { name: 'Orders' })).toBe(before)
    expect(before).toHaveAttribute('aria-modal', 'true')
    expect(before).toHaveStyle({ position: 'fixed' })
    expect(screen.getByRole('textbox', { name: 'Note' })).toBe(field)
    expect(field).toHaveValue('to check')
    expect(mounted).toHaveBeenCalledTimes(1)
    expect(onExpandedChange).toHaveBeenLastCalledWith(true)
    // Its place kept, as wide a column as its own, and the page still under it.
    expect(place()).toHaveClass('lg:col-span-2')
    expect(place()).toHaveAttribute('aria-hidden', 'true')
    expect(place()!.nextElementSibling).toBe(screen.getByText('after'))
    expect(document.body).toHaveStyle({ overflow: 'hidden' })
    await expectAccessible(container)

    await user.click(screen.getByRole('button', { name: 'Reduce Orders' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(panel()).toBe(before)
    expect(before.getAttribute('style') ?? '').toBe('')
    expect(before).not.toHaveAttribute('tabindex')
    expect(place()).toBe(screen.getByText('after'))
    expect(document.body).not.toHaveStyle({ overflow: 'hidden' })
    expect(field).toHaveValue('to check')
    expect(mounted).toHaveBeenCalledTimes(1)
    expect(onExpandedChange).toHaveBeenLastCalledWith(false)
  })

  it('takes the hint of its button away with the press, in the words it had', async () => {
    const user = userEvent.setup()
    render(orders())
    await user.hover(screen.getByRole('button', { name: 'Enlarge Orders' }))
    // For the eye alone: the button's name says as much.
    const hint = await screen.findByRole('tooltip', { hidden: true })
    expect(hint).toHaveTextContent('Enlarge')
    const said: string[] = []
    const watched = new MutationObserver(() => said.push(hint.textContent!))
    watched.observe(hint, { childList: true, characterData: true, subtree: true })
    await user.click(screen.getByRole('button', { name: 'Enlarge Orders' }))
    await waitFor(() => expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument())
    watched.disconnect()
    expect(said).toEqual([])
  })

  it('keeps the keyboard in it, and Escape puts it back, the focus on its button all along', async () => {
    const user = userEvent.setup()
    render(
      <>
        {orders()}
        <button type="button">Elsewhere</button>
      </>,
    )
    await user.tab()
    const button = screen.getByRole('button', { name: 'Enlarge Orders' })
    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(button).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('textbox')).toHaveFocus()
    await user.tab()
    expect(button).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('is put back by a press beside it, on what covers the page', async () => {
    const user = userEvent.setup()
    render(orders())
    await user.click(screen.getByRole('button'))

    await user.click(place()!.firstElementChild!)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(place()).toBeNull()
  })

  it('is held by the page: opened from elsewhere, it takes the focus and gives it back', async () => {
    const user = userEvent.setup()
    function Page() {
      const [large, setLarge] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setLarge(true)}>
            See the orders
          </button>
          {orders({ expanded: large, onExpandedChange: setLarge })}
        </>
      )
    }
    render(<Page />)
    await user.click(screen.getByRole('button', { name: 'See the orders' }))

    // Its name is said, as a dialog's.
    expect(screen.getByRole('dialog', { name: 'Orders' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'See the orders' })).toHaveFocus()
  })

  it('stays as the page says: asked, it is told, and nothing moves until its prop does', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()
    render(orders({ expanded: false, onExpandedChange }))

    await user.click(screen.getByRole('button'))

    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('leaves Escape to a dialog opened from it, whose charts keep their own heights', async () => {
    const user = userEvent.setup()
    function Page() {
      const [open, setOpen] = useState(false)
      return (
        <Panel title="Orders" expandable defaultExpanded>
          <button type="button" onClick={() => setOpen(true)}>
            Details
          </button>
          <Dialog open={open} onClose={() => setOpen(false)} title="The details">
            <p>…</p>
          </Dialog>
        </Panel>
      )
    }
    render(<Page />)
    await user.click(screen.getByRole('button', { name: 'Details' }))
    await screen.findByRole('dialog', { name: 'The details' })

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'The details' })).not.toBeInTheDocument())
    expect(screen.getByRole('dialog', { name: 'Orders' })).toBeInTheDocument()
    expect(document.body).toHaveStyle({ overflow: 'hidden' })

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body).not.toHaveStyle({ overflow: 'hidden' })
  })

  it('is put back by Escape from a chart that has nothing to give up, and not before', async () => {
    const user = userEvent.setup()
    const data = [1, 2, 3].map((value, index) => ({ t: Date.UTC(2026, 9, 1 + index), a: value }))
    render(
      <Panel title="Orders" expandable defaultExpanded>
        <LineChart aria-label="Sent" data={data} series={[{ key: 'a', label: 'Sent' }]} animated={false} />
      </Panel>,
    )
    act(() => screen.getByRole('img', { name: /Sent/ }).focus())
    await user.keyboard('{ArrowRight}')

    // A day is read: Escape gives it up first.
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('leaves nothing behind when it goes from the page while large', () => {
    const { unmount, container } = render(<StrictMode>{orders({ defaultExpanded: true })}</StrictMode>)
    expect(place()).not.toBeNull()

    unmount()

    expect(container).toBeEmptyDOMElement()
    expect(document.body).not.toHaveStyle({ overflow: 'hidden' })
  })

  it('says it in the provider’s language, with the key that puts it back', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        {orders({ title: 'Commandes' })}
      </IoitiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Agrandir Commandes' }))

    expect(screen.getByRole('button', { name: 'Réduire Commandes' })).toHaveAccessibleDescription('Réduire (Échap)')
    // Said in the panel, which holds the page.
    await waitFor(() => expect(within(screen.getByRole('dialog')).getByText('Agrandi. Échap le remet à sa place')).toBeInTheDocument())
  })
})

describe('the way of a panel made large', () => {
  const asked = fakeAnimations(null)
  const HOME = { x: 40, y: 300, width: 400, height: 200 }
  const LARGE = { x: 24, y: 24, width: 976, height: 720 }
  const rect = ({ x, y, width, height }: typeof HOME) => ({ x, y, width, height, left: x, top: y, right: x + width, bottom: y + height, toJSON: () => ({}) })
  /** Where the panel is seen now, on its way, where a test says so. */
  let midway: typeof HOME | null

  beforeEach(() => {
    midway = null
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (!(this instanceof HTMLElement) || this.tagName !== 'SECTION') return rect({ x: 0, y: 0, width: 0, height: 0 })
      if (midway) return rect(midway)
      return rect(this.style.position !== 'fixed' ? HOME : this.style.inset ? LARGE : HOME)
    })
  })
  const box = ({ x, y, width, height }: typeof HOME) => ({ top: `${y}px`, left: `${x}px`, width: `${width}px`, height: `${height}px` })
  /** The way of the panel itself, the last asked. */
  const way = () => asked.filter((each) => each.box === panel()).at(-1)!
  const endAll = () => act(() => asked.forEach((each) => each.end()))

  it('grows from its place, what it holds laid out once, at the size it goes to', () => {
    render(orders())
    fireEvent.click(screen.getByRole('button'))

    expect(way().frames).toEqual([expect.objectContaining(box(HOME)), expect.objectContaining(box(LARGE))])
    expect(way().options).toMatchObject({ duration: 320 })
    const held = screen.getByRole('textbox').closest<HTMLElement>('.p-5')!
    expect(held.style.width).not.toBe('')
    expect(panel()).toHaveStyle({ overflow: 'clip' })

    endAll()
    expect(held.style.width).toBe('')
    expect(panel().style.overflow).toBe('')
    expect(panel()).toHaveStyle({ position: 'fixed' })
  })

  it('goes back sooner, over the page until it is in its place', () => {
    render(orders())
    fireEvent.click(screen.getByRole('button'))
    endAll()

    fireEvent.click(screen.getByRole('button'))

    expect(way().frames).toEqual([expect.objectContaining(box(LARGE)), expect.objectContaining(box(HOME))])
    expect(way().options).toMatchObject({ duration: 200 })
    // No dialog any more, though it is still seen over the page, its place kept.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(panel()).toHaveStyle({ position: 'fixed' })
    expect(place()).not.toBeNull()

    endAll()
    expect(panel().style.position).toBe('')
    expect(place()).toBeNull()
  })

  it('goes on from where it is when it is put back on its way', () => {
    render(orders())
    fireEvent.click(screen.getByRole('button'))
    midway = { x: 30, y: 120, width: 700, height: 500 }
    const before = way()

    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(before.cancel).toHaveBeenCalled()
    expect(way().frames[0]).toMatchObject(box({ x: 30, y: 120, width: 700, height: 500 }))
  })

  it('is in its place at once where the page is scrolled on its way back', () => {
    render(orders())
    fireEvent.click(screen.getByRole('button'))
    endAll()
    fireEvent.click(screen.getByRole('button'))

    fireEvent.scroll(document)

    expect(panel().style.position).toBe('')
    expect(place()).toBeNull()
  })

  it('is there at once where motion is reduced, what it holds fading in', () => {
    document.documentElement.dataset.reducedMotion = 'always'
    render(orders())
    fireEvent.click(screen.getByRole('button'))

    expect(way()).toBeUndefined()
    expect(panel().style.overflow).toBe('')
    expect(asked.some((each) => each.box.contains(screen.getByRole('textbox')) && each.frames[0].opacity === 0)).toBe(true)
  })

  it('is simply there where it is large from the start', () => {
    render(<StrictMode>{orders({ defaultExpanded: true })}</StrictMode>)

    expect(screen.getByRole('dialog', { name: 'Orders' })).toHaveStyle({ position: 'fixed' })
    expect(way()).toBeUndefined()
  })
})
