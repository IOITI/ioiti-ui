import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { ButtonLink } from './ButtonLink.js'
import { IconButton } from './IconButton.js'
import { IoitiProvider } from './IoitiProvider.js'
import { ShortcutsDialog } from './ShortcutsDialog.js'
import { useShortcut } from './shortcuts-context.js'
import { Button } from './ui/button.js'
import { Dialog } from './ui/settle-modal.js'

const app = (page: ReactNode) => render(<IoitiProvider>{page}</IoitiProvider>)

/** The keys shown beside the controls, in the page's order. */
const keysShown = () => [...document.querySelectorAll('[data-slot="key-shown"]')].map((each) => each.textContent)

describe('a key of its own', () => {
  it('presses a button, an icon and a link, and is said with their names', async () => {
    const user = userEvent.setup()
    const pressed = vi.fn()
    app(
      <>
        <Button shortcut="s" onClick={() => pressed('save')}>
          Save
        </Button>
        <IconButton shortcut="left" label="Previous day" icon={<svg />} onClick={() => pressed('previous')} />
        <ButtonLink shortcut="mod+l" href="#orders" onClick={() => pressed('orders')}>
          Orders
        </ButtonLink>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-keyshortcuts', 'S')
    expect(screen.getByRole('button', { name: 'Previous day' })).toHaveAttribute('aria-keyshortcuts', 'ArrowLeft')
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-keyshortcuts', 'Control+L')

    await user.keyboard('s{ArrowLeft}{Control>}l{/Control}')
    expect(pressed.mock.calls).toEqual([['save'], ['previous'], ['orders']])
    expect(document.body).toHaveFocus()
  })

  it('presses once however long it is held, and not a button that cannot be pressed', () => {
    const pressed = vi.fn()
    const page = (state: { disabled?: boolean; pending?: boolean }) => (
      <IoitiProvider>
        <Button shortcut="s" onClick={pressed} {...state}>
          Save
        </Button>
      </IoitiProvider>
    )
    const { rerender } = render(page({}))
    fireEvent.keyDown(window, { key: 's' })
    // Held: the page is not left the key either.
    expect(fireEvent.keyDown(window, { key: 's', repeat: true })).toBe(false)
    expect(pressed).toHaveBeenCalledTimes(1)

    for (const state of [{ disabled: true }, { pending: true }]) {
      rerender(page(state))
      expect(fireEvent.keyDown(window, { key: 's' })).toBe(true)
    }
    rerender(page({}))
    fireEvent.keyDown(window, { key: 's' })
    expect(pressed).toHaveBeenCalledTimes(2)
  })

  it('leaves a link that is on its way, or leads nowhere, alone', () => {
    const followed = vi.fn((event: React.MouseEvent) => event.preventDefault())
    const page = (href: string | null, pending = false) => (
      <IoitiProvider>
        <ButtonLink shortcut="right" href={href} pending={pending} onClick={followed}>
          Next day
        </ButtonLink>
      </IoitiProvider>
    )
    const { rerender } = render(page(null))
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    rerender(page('/2026-10-13'))
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(followed).toHaveBeenCalledTimes(1)
    rerender(page('/2026-10-13', true))
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(followed).toHaveBeenCalledTimes(1)
  })

  it('follows another key given it, and goes with it; the ref it is given is served', () => {
    const pressed = vi.fn()
    const ref = createRef<HTMLButtonElement>()
    const page = (shortcut?: string) => (
      <IoitiProvider>
        <Button ref={ref} shortcut={shortcut} onClick={pressed}>
          Save
        </Button>
      </IoitiProvider>
    )
    const { rerender, unmount } = render(page())
    const button = screen.getByRole('button', { name: 'Save' })
    expect(ref.current).toBe(button)
    expect(button).not.toHaveAttribute('aria-keyshortcuts')
    rerender(page('a'))
    fireEvent.keyDown(window, { key: 'a' })
    rerender(page('b'))
    fireEvent.keyDown(window, { key: 'a' })
    fireEvent.keyDown(window, { key: 'b' })
    expect(pressed).toHaveBeenCalledTimes(2)
    expect(button).toHaveAttribute('aria-keyshortcuts', 'B')
    rerender(page())
    expect(button).not.toHaveAttribute('aria-keyshortcuts')
    unmount()
    expect(ref.current).toBeNull()
  })

  it('is left to what has the focus where that takes it itself: another button, a slider, a field', async () => {
    const user = userEvent.setup()
    const pressed = vi.fn()
    app(
      <>
        <Button shortcut="enter" onClick={() => pressed('send')}>
          Send
        </Button>
        <Button shortcut="right" onClick={() => pressed('next')}>
          Next
        </Button>
        <Button onClick={() => pressed('cancel')}>Cancel</Button>
        <input type="range" aria-label="Volume" />
        <input aria-label="Note" />
      </>,
    )
    screen.getByRole('button', { name: 'Cancel' }).focus()
    await user.keyboard('{Enter}')
    expect(pressed.mock.calls).toEqual([['cancel']])
    screen.getByRole('slider', { name: 'Volume' }).focus()
    expect(fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })).toBe(true)
    screen.getByRole('textbox', { name: 'Note' }).focus()
    expect(fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })).toBe(true)
    // An arrow is no button's: it is heard with the focus on one.
    screen.getByRole('button', { name: 'Cancel' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(pressed.mock.calls).toEqual([['cancel'], ['next']])
  })

  it('works in the dialog that holds its button, and there alone', async () => {
    const user = userEvent.setup()
    const pressed = vi.fn()
    app(
      <>
        <Button shortcut="s" onClick={() => pressed('page')}>
          Save the page
        </Button>
        <Button shortcut="r" onClick={() => pressed('refresh')}>
          Refresh
        </Button>
        <Dialog
          open
          onOpenChange={() => {}}
          title="New order"
          footer={
            <Button shortcut="s" onClick={() => pressed('dialog')}>
              Save
            </Button>
          }
        >
          <p>An order.</p>
        </Dialog>
      </>,
    )
    await screen.findByRole('dialog', { name: 'New order' })
    await user.keyboard('sr')
    expect(pressed.mock.calls).toEqual([['dialog']])
  })

  it('presses a control of the page’s own, whose shortcut names it', async () => {
    const user = userEvent.setup()
    const opened = vi.fn()
    function Page({ there }: { there: boolean }) {
      const card = useRef<HTMLButtonElement>(null)
      useShortcut('o', opened, { control: card })
      return there ? (
        <button ref={card} type="button" aria-label="Open the order">
          4021
        </button>
      ) : null
    }
    const page = (there: boolean) => (
      <IoitiProvider>
        <Page there={there} />
        <ShortcutsDialog />
      </IoitiProvider>
    )
    const { rerender } = render(page(false))
    await user.keyboard('o?')
    expect(opened).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    rerender(page(true))
    expect(screen.getByRole('button', { name: 'Open the order' })).toHaveAttribute('aria-keyshortcuts', 'O')
    await user.keyboard('o')
    expect(opened).toHaveBeenCalledTimes(1)
    await user.keyboard('?')
    expect(await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })).toHaveTextContent('Open the order')
  })

  it('is listed in the button’s own words, as they are, under the page’s heading', async () => {
    const user = userEvent.setup()
    app(
      <>
        <Button shortcut="s" done={false} doneText="Saved" loadingText="Saving…" leftIcon={<svg />}>
          Save <span aria-hidden>*</span>
        </Button>
        <Button shortcut="d" disabled>
          Remove
        </Button>
        <IconButton shortcut="r" label="Refresh" icon={<svg />} />
        <ShortcutsDialog />
      </>,
    )
    await user.keyboard('?')
    const dialog = await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })
    const listed = within(dialog).getByRole('heading', { name: 'On this page' }).parentElement!
    expect([...listed.querySelectorAll('dt')].map((each) => each.textContent)).toEqual(['Save', 'Remove', 'Refresh'])
    expect([...listed.querySelectorAll('dd')].map((each) => each.textContent)).toEqual(['S', 'D', 'R'])
  })

  it('says that nothing hears it without a provider, in development', () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<Button shortcut="s">Save</Button>)
    expect(warned).toHaveBeenCalledWith(expect.stringContaining('no IoitiProvider around it'))
    warned.mockRestore()
  })
})

describe('a button pressed by its key', () => {
  const asked: { frames: PropertyIndexedKeyframes; reverse: ReturnType<typeof vi.fn> }[] = []
  beforeEach(() => {
    vi.useFakeTimers()
    asked.length = 0
    // jsdom draws nothing: what is asked of the browser is kept.
    Element.prototype.animate = function (frames) {
      const reverse = vi.fn()
      asked.push({ frames: frames as PropertyIndexedKeyframes, reverse })
      return { reverse } as unknown as Animation
    }
  })
  afterEach(() => {
    vi.useRealTimers()
    Reflect.deleteProperty(Element.prototype, 'animate')
  })

  it('is seen pressed for as long as the key is down, half a second at most', () => {
    app(<Button shortcut="s">Save</Button>)
    fireEvent.keyDown(window, { key: 's' })
    expect(asked).toMatchObject([{ frames: { scale: '0.97' } }])
    expect(asked[0].reverse).not.toHaveBeenCalled()
    fireEvent.keyUp(window, { key: 's' })
    act(() => void vi.advanceTimersByTime(1000))
    expect(asked[0].reverse).toHaveBeenCalledTimes(1)

    // A key a Mac never says is let go of, ⌘ held.
    fireEvent.keyDown(window, { key: 's' })
    act(() => void vi.advanceTimersByTime(500))
    expect(asked[1].reverse).toHaveBeenCalledTimes(1)
  })

  it('dims where motion is reduced', () => {
    render(
      <IoitiProvider reducedMotion="always">
        <Button shortcut="s">Save</Button>
      </IoitiProvider>,
    )
    fireEvent.keyDown(window, { key: 's' })
    expect(asked).toMatchObject([{ frames: { opacity: 0.6 } }])
  })
})

describe('Alt held', () => {
  afterEach(() => vi.useRealTimers())

  const hold = (ms: number, on: Element | Window = window) => {
    fireEvent.keyDown(on, { key: 'Alt', altKey: true })
    act(() => void vi.advanceTimersByTime(ms))
  }
  const page = (
    <>
      <Button shortcut="s">Save</Button>
      <Button shortcut="mod+enter">Send</Button>
      <Button shortcut="d" disabled>
        Remove
      </Button>
      <Button>Close</Button>
      <input aria-label="Note" />
    </>
  )

  it('shows each key beside its button, those that would answer, until it is let go of', async () => {
    vi.useFakeTimers()
    app(page)
    hold(300)
    expect(keysShown()).toEqual([])
    act(() => void vi.advanceTimersByTime(150))
    expect(keysShown()).toEqual(['S', 'Ctrl↵Enter'])
    // For the eye alone: a screen reader has them with the names.
    for (const each of document.querySelectorAll('[data-slot="key-shown"]')) expect(each).toHaveAttribute('aria-hidden', 'true')
    // Once it has shown them, Alt let go of opens no menu of the browser's.
    expect(fireEvent.keyUp(window, { key: 'Alt' })).toBe(false)
    vi.useRealTimers()
    await waitFor(() => expect(keysShown()).toEqual([]))
  })

  it('shows nothing to a hand that presses Alt with something else, nor to one that writes', () => {
    vi.useFakeTimers()
    app(page)
    hold(200)
    fireEvent.keyDown(window, { key: 'Tab', altKey: true })
    act(() => void vi.advanceTimersByTime(1000))
    expect(keysShown()).toEqual([])
    fireEvent.keyUp(window, { key: 'Alt' })

    hold(200)
    expect(fireEvent.keyUp(window, { key: 'Alt' })).toBe(true)
    act(() => void vi.advanceTimersByTime(1000))
    expect(keysShown()).toEqual([])

    fireEvent.keyDown(window, { key: 'Alt', altKey: true, ctrlKey: true })
    act(() => void vi.advanceTimersByTime(1000))
    expect(keysShown()).toEqual([])

    const note = screen.getByRole('textbox', { name: 'Note' })
    note.focus()
    hold(1000, note)
    expect(keysShown()).toEqual([])
  })

  it('shows those of the dialog that is open, and draws an accessible page', async () => {
    app(
      <>
        {page}
        <Dialog open onOpenChange={() => {}} title="New order" footer={<Button shortcut="c">Cancel</Button>}>
          <p>An order.</p>
        </Dialog>
      </>,
    )
    const dialog = await screen.findByRole('dialog', { name: 'New order' })
    fireEvent.keyDown(window, { key: 'Alt', altKey: true })
    await waitFor(() => expect(keysShown()).toEqual(['C']))
    await expectAccessible(dialog)
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(keysShown()).toEqual([]))
  })

  it('shows them in the language’s own names', () => {
    vi.useFakeTimers()
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <Button shortcut="shift+delete">Supprimer</Button>
      </IoitiProvider>,
    )
    hold(500)
    expect(keysShown()[0]).toContain('Maj')
    expect(keysShown()[0]).toContain('Suppr')
  })

  it('follows a button that comes while the page changes, once held again', () => {
    vi.useFakeTimers()
    function Page() {
      const [more, setMore] = useState(false)
      return (
        <>
          <Button shortcut="m" onClick={() => setMore(true)}>
            More
          </Button>
          {more && <Button shortcut="l">Less</Button>}
        </>
      )
    }
    app(<Page />)
    fireEvent.keyDown(window, { key: 'm' })
    hold(500)
    expect(keysShown()).toEqual(['M', 'L'])
  })
})
