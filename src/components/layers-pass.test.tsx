// Layers one after another: a hint takes its neighbour's place, toasts show that others wait.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { useToast } from './toast-context.js'
import { ToastProvider } from './ToastProvider.js'
import { Tooltip } from './ui/directional-tooltip.js'
import { UndoToast } from './ui/undo-toast.js'

const shown = () => screen.queryAllByRole('tooltip', { hidden: true }).filter((box) => box.style.visibility !== 'hidden')
const later = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('one hint after another', () => {
  const asked = fakeAnimations(null)
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
  })
  afterEach(() => vi.useRealTimers())

  const bar = (
    <>
      <Tooltip content="Bold text">
        <button type="button">Bold</button>
      </Tooltip>
      <Tooltip content="Slanted text">
        <button type="button">Italic</button>
      </Tooltip>
    </>
  )

  it('waits for the first, then goes along at once, one shown at a time', () => {
    render(bar)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Bold' }))
    expect(shown()).toHaveLength(0)
    later(150)
    expect(shown().map((box) => box.textContent)).toEqual(['Bold text'])
    asked.length = 0
    fireEvent.mouseLeave(screen.getByRole('button', { name: 'Bold' }))
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Italic' }))
    expect(shown().map((box) => box.textContent)).toEqual(['Slanted text'])
    expect(asked.some(({ frames }) => 'translate' in frames[0])).toBe(true)
    // Its Escape is its own.
    fireEvent.keyDown(document, { key: 'Escape' })
    later(500)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Bold' }))
    expect(screen.getAllByRole('tooltip', { hidden: true }).every((box) => box.textContent !== 'Bold text' || box.style.visibility === 'hidden')).toBe(true)
  })

  it('leaves nothing behind once its page is gone', () => {
    const { unmount } = render(bar)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Bold' }))
    later(150)
    unmount()
    render(bar)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Bold' }))
    expect(shown().filter((box) => box.isConnected && box.style.opacity !== '0')).toHaveLength(0)
  })
})

describe('toasts that wait', () => {
  function Ask() {
    const toast = useToast()
    return (
      <button type="button" onClick={() => ['One', 'Two', 'Three', 'Four'].forEach((title) => toast({ title }))}>
        Go
      </button>
    )
  }

  it('show as edges behind the one read, two at most, and are not said', async () => {
    const { container } = render(
      <ToastProvider>
        <Ask />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(screen.getByText('One')).toBeInTheDocument())
    expect(screen.queryByText('Two')).not.toBeInTheDocument()
    expect(container.querySelectorAll('[data-behind]')).toHaveLength(2)
    expect(container.querySelector('[data-behind]')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('what is undone', () => {
  it('is said in the place of what was done', async () => {
    render(<UndoToast open title="Order archived" restoredMessage="Order back" />)
    fireEvent.click(await screen.findByRole('button', { name: /undo/i }))
    expect(screen.getByText('Order back')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Order archived')).not.toBeInTheDocument())
  })
})
