import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { FollowEnd } from './FollowEnd.js'
import { IoitiProvider } from './IoitiProvider.js'

// jsdom lays nothing out: a frame of 100 px, over what is written, as tall as the test says.
let height = 0
let grew: (() => void)[] = []
beforeEach(() => {
  height = 1000
  grew = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(told: () => void) {
        grew.push(told)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(() => height)
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const grow = (to: number) => {
  height = to
  act(() => grew.forEach((told) => told()))
}
const scrollTo = (frame: HTMLElement, top: number) => {
  frame.scrollTop = top
  fireEvent.scroll(frame)
}
const written = (props: { of?: string; live?: boolean } = {}) => (
  <div data-testid="frame" style={{ overflowY: 'auto' }}>
    <FollowEnd {...props}>
      <p>What is written</p>
    </FollowEnd>
  </div>
)

describe('FollowEnd', () => {
  it('keeps to the foot as it grows, and lets go once the reader scrolls up', async () => {
    const { container } = render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    expect(frame.scrollTop).toBe(900)
    fireEvent.scroll(frame)
    grow(1200)
    expect(frame.scrollTop).toBe(1100)
    fireEvent.scroll(frame)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    scrollTo(frame, 500)
    grow(1400)
    expect(frame.scrollTop).toBe(500)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
    await expectAccessible(container)

    // Back at the foot by the reader's own scroll: followed again.
    scrollTo(frame, 1300)
    grow(1500)
    expect(frame.scrollTop).toBe(1400)
  })

  it('goes back by its button, the keys going on from what is written', async () => {
    const user = userEvent.setup()
    render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    scrollTo(frame, 200)
    await user.click(screen.getByRole('button', { name: 'Latest' }))
    await waitFor(() => expect(frame.scrollTop).toBe(900))
    expect(frame.contains(document.activeElement)).toBe(true)
    await waitFor(() => expect(screen.queryByRole('button')).not.toBeInTheDocument())
    grow(1300)
    expect(frame.scrollTop).toBe(1200)
  })

  it('starts anew for another one, and stays where it is once nothing is written', () => {
    const { rerender } = render(written({ of: 'first' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    scrollTo(frame, 200)
    rerender(written({ of: 'second' }))
    grow(1000)
    expect(frame.scrollTop).toBe(900)
    fireEvent.scroll(frame)

    // What it ends with is still shown; what comes after is not followed.
    height = 1100
    rerender(written({ of: 'second', live: false }))
    expect(frame.scrollTop).toBe(1000)
    height = 1300
    rerender(written({ of: 'second', live: false }))
    expect(frame.scrollTop).toBe(1000)
  })

  it('says its way back in French', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        {written()}
      </IoitiProvider>,
    )
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    scrollTo(frame, 200)
    expect(screen.getByRole('button', { name: 'Aller à la fin' })).toBeInTheDocument()
  })
})
