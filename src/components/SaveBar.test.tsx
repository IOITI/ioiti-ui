import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SaveBar } from './SaveBar.js'
import { ToastProvider } from './ToastProvider.js'
import { useToast } from './toast-context.js'

function Settings() {
  const toast = useToast()
  const [saved, setSaved] = useState(500)
  const [limit, setLimit] = useState(500)
  return (
    <>
      <label>
        Limit <input value={limit} onChange={(event) => setLimit(Number(event.target.value))} />
      </label>
      <SaveBar
        open={limit !== saved}
        message="1 unsaved change"
        onDiscard={() => setLimit(saved)}
        onSave={() => {
          setSaved(limit)
          toast({ title: 'Saved' })
        }}
      />
    </>
  )
}

describe('SaveBar', () => {
  it('comes while there is something to save, says it once, and goes once saved', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <Settings />
      </ToastProvider>,
    )
    expect(screen.queryByRole('region', { name: 'Unsaved changes' })).not.toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: 'Limit' }), '0')
    const bar = screen.getByRole('region', { name: 'Unsaved changes' })
    expect(bar).toHaveTextContent('1 unsaved change')
    await waitFor(() => expect(document.querySelector('[data-ioiti-announcer]')).toHaveTextContent('1 unsaved change'))

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Unsaved changes' })).not.toBeInTheDocument())
    expect(await screen.findByText('Saved')).toBeInTheDocument()
  })

  it('discards the changes', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <Settings />
      </ToastProvider>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Limit' }), '0')
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(screen.getByRole('textbox', { name: 'Limit' })).toHaveValue('500')
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Unsaved changes' })).not.toBeInTheDocument())
  })

  it('lifts the toasts above it while it is there', async () => {
    const user = userEvent.setup()
    function Lifted() {
      const toast = useToast()
      return (
        <>
          <button type="button" onClick={() => toast({ title: 'Imported' })}>
            Toast
          </button>
          <SaveBar open message="2 unsaved changes" onSave={() => {}} />
        </>
      )
    }
    render(
      <ToastProvider>
        <Lifted />
      </ToastProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Toast' }))
    const frame = (await screen.findByText('Imported')).closest('.fixed') as HTMLElement
    // jsdom lays nothing out: the bar's height is read as none, and its gap is all that is left.
    expect(frame.style.marginBottom).toBe('16px')
  })

  it('keeps Save from being pressed while what there is to save is not valid, and says why at once', async () => {
    const user = userEvent.setup()
    let saved = 0
    render(
      <SaveBar
        open
        message="2 unsaved changes"
        saveDisabled
        error="1 field holds a value that cannot be used."
        onSave={() => (saved += 1)}
      />,
    )

    const save = screen.getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    await user.click(save)
    expect(saved).toBe(0)
    expect(screen.getByRole('alert')).toHaveTextContent('1 field holds a value that cannot be used.')
  })

  it('says its save on its way while it is pending, Discard not pressed meanwhile', () => {
    render(<SaveBar open onSave={() => {}} onDiscard={() => {}} pending />)
    expect(screen.getByRole('button', { name: 'Saving' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
  })
})

describe('a bar closed as its save ends', () => {
  interface State {
    open?: boolean
    pending?: boolean
    error?: string
    changes?: number
  }
  const bar = ({ open = true, pending = false, error, changes = 3 }: State = {}) => (
    <SaveBar open={open} pending={pending} error={error} message={`${changes} unsaved changes`} onSave={() => {}} onDiscard={() => {}}>
      <button type="button">Preview</button>
    </SaveBar>
  )
  const region = () => screen.queryByRole('region', { name: 'Unsaved changes' })
  /** The bar still on screen, its one word said: out of reach, and no longer read. */
  const saying = () => document.querySelector<HTMLElement>('[inert]')
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  // framer-motion draws on the window's real frames, and its exit ends on one: a test waits for it on the real clock.
  const fake = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

  afterEach(() => vi.useRealTimers())

  it('says "Saved" for a second, then leaves', async () => {
    fake()
    const { rerender } = render(bar())
    rerender(bar({ pending: true }))
    rerender(bar({ open: false, changes: 0 }))

    // Its changes are saved: it is no longer the region of any, nor can it be pressed.
    expect(region()).toBeNull()
    expect(saying()).toHaveAttribute('aria-hidden', 'true')
    expect(saying()!.querySelector('path[d^="M4 12"]')).not.toBeNull()
    // What stood beside Save fades as it was: never "0 unsaved changes".
    expect(screen.getByText('3 unsaved changes').parentElement).toHaveClass('opacity-0')
    wait(60)
    expect(document.querySelector('[data-ioiti-announcer="polite"]')).toHaveTextContent('Saved')

    wait(939)
    expect(saying()).not.toBeNull()
    wait(1)
    vi.useRealTimers()
    await waitFor(() => expect(saying()).toBeNull())
  })

  it('waits for the end of a save under way, and leaves without a word if that failed', async () => {
    fake()
    const { rerender } = render(bar())
    // The page's data came before its action ended, or it closes the bar as it saves.
    rerender(bar({ open: false, pending: true, changes: 0 }))
    expect(region()).toHaveTextContent('3 unsaved changes')
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
    rerender(bar({ open: false }))
    expect(saying()).not.toBeNull()

    // Changed again meanwhile: a bar of unsaved changes again.
    rerender(bar({ changes: 1 }))
    expect(saying()).toBeNull()
    expect(region()).toHaveTextContent('1 unsaved change')

    rerender(bar({ open: false, pending: true }))
    rerender(bar({ open: false, error: 'The server did not answer.' }))
    expect(saying()).toBeNull()
    vi.useRealTimers()
    await waitFor(() => expect(region()).toBeNull())
  })

  it('knows its save by its end, a moment before: a page that reads its data again first', () => {
    fake()
    const { rerender } = render(bar({ pending: true }))
    rerender(bar())
    wait(900)
    rerender(bar({ open: false }))
    expect(saying()).not.toBeNull()

    rerender(bar({ pending: true }))
    rerender(bar())
    wait(1100)
    rerender(bar({ open: false }))
    expect(saying()).toBeNull()
  })

  it('never says it of changes thrown away, though a save has just failed', async () => {
    const user = userEvent.setup()
    function Page() {
      const [open, setOpen] = useState(true)
      const [pending, setPending] = useState(false)
      return (
        <>
          <SaveBar open={open} pending={pending} onSave={() => setPending(true)} onDiscard={() => setOpen(false)} />
          <button type="button" onClick={() => setPending(false)}>
            Fail
          </button>
        </>
      )
    }
    render(<Page />)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.click(screen.getByRole('button', { name: 'Fail' }))
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(saying()).toBeNull()
    await waitFor(() => expect(region()).toBeNull())
  })
})
