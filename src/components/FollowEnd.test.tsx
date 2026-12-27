import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { glideSize } from '../lib/gliding-size.js'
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
      private told: () => void
      constructor(told: () => void) {
        this.told = told
        grew.push(told)
      }
      observe() {}
      unobserve() {}
      disconnect() {
        grew = grew.filter((told) => told !== this.told)
      }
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
/** A box in it, or beside it, glides from 60 px to less: at its new height for a moment, it takes the view up. */
const measure = async (frame: HTMLElement, up: number) => {
  glideSize(document.createElement('div'), 'height', 60)
  frame.scrollTop -= up
  await act(() => Promise.resolve())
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

  it('lets go of a scroll up by a line, or a pixel at a time, its button there once the end is out of sight', () => {
    render(written())
    const frame = screen.getByTestId('frame')
    // It has just outgrown its frame: 30 px are all there is to scroll.
    grow(130)
    fireEvent.scroll(frame)
    expect(frame.scrollTop).toBe(30)
    scrollTo(frame, 0)
    // A browser may tell of a scroll again once it is over.
    fireEvent.scroll(frame)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    grow(145)
    expect(frame.scrollTop).toBe(0)
    grow(190)
    expect(frame.scrollTop).toBe(0)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()

    scrollTo(frame, 90)
    grow(1000)
    expect(frame.scrollTop).toBe(900)
    fireEvent.scroll(frame)
    for (let top = 899; top > 895; top -= 1) scrollTo(frame, top)
    grow(1020)
    expect(frame.scrollTop).toBe(896)
  })

  it('goes on following what the reader has not left: a tall block that comes before the last scroll is told, an end that comes up', () => {
    render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    grow(1020)
    // The browser tells of that scroll at its next frame: another block is there by then.
    height = 1200
    fireEvent.scroll(frame)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    grow(1200)
    expect(frame.scrollTop).toBe(1100)
    fireEvent.scroll(frame)

    // What is written gets shorter: the browser brings the view up to its new end.
    height = 700
    scrollTo(frame, 600)
    grow(800)
    expect(frame.scrollTop).toBe(700)
  })

  it('goes on following where a box was measured at a lower height: the browser took the view up, not the reader', async () => {
    const user = userEvent.setup()
    render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    await measure(frame, 23)
    expect(frame.scrollTop).toBe(900)
    fireEvent.scroll(frame)
    grow(1200)
    expect(frame.scrollTop).toBe(1100)
    fireEvent.scroll(frame)

    // Let go of, the view is the reader's: nothing leads it back there.
    scrollTo(frame, 700)
    await measure(frame, 23)
    expect(frame.scrollTop).toBe(677)
    fireEvent.scroll(frame)
    grow(1300)
    expect(frame.scrollTop).toBe(677)

    // On its way there by the button, it goes on from where it was.
    await user.click(screen.getByRole('button', { name: 'Latest' }))
    await waitFor(() => expect(frame.scrollTop).toBeGreaterThan(1060))
    await measure(frame, 40)
    fireEvent.scroll(frame)
    await waitFor(() => expect(frame.scrollTop).toBe(1200))
    grow(1400)
    expect(frame.scrollTop).toBe(1300)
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

  it('goes on to its end where what is written ends on the way there', async () => {
    const user = userEvent.setup()
    const { rerender } = render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    scrollTo(frame, 780)
    await user.click(screen.getByRole('button', { name: 'Latest' }))
    await waitFor(() => expect(frame.scrollTop).toBeGreaterThan(780))
    // Its last line comes with its end: the view is not put there at once, which its next step would take back up.
    height = 1040
    rerender(written({ live: false }))
    expect(frame.scrollTop).toBeLessThan(940)
    await waitFor(() => expect(frame.scrollTop).toBe(940))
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

  it('leaves the reader where they are as it is written on, and follows it for one who is at its foot', async () => {
    // Opened once it was over: at its top.
    const { rerender } = render(written({ of: 'task', live: false }))
    const frame = screen.getByTestId('frame')
    height = 1200
    rerender(written({ of: 'task' }))
    grow(1200)
    expect(frame.scrollTop).toBe(0)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()

    // Over again, they go down to its foot by themselves; it goes on, longer at once.
    rerender(written({ of: 'task', live: false }))
    scrollTo(frame, 700)
    scrollTo(frame, 1100)
    height = 1300
    rerender(written({ of: 'task' }))
    expect(frame.scrollTop).toBe(1200)
    grow(1500)
    expect(frame.scrollTop).toBe(1400)
    fireEvent.scroll(frame)
    await waitFor(() => expect(screen.queryByRole('button')).not.toBeInTheDocument())

    // Followed to its end, and read again from further up.
    rerender(written({ of: 'task', live: false }))
    scrollTo(frame, 600)
    rerender(written({ of: 'task' }))
    grow(1700)
    expect(frame.scrollTop).toBe(600)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
  })

  it('knows its reader at its foot once it is over, a box measured or not, and leaves them their few lines above it', async () => {
    const { rerender } = render(written({ of: 'job' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    // It ends with a step that folds: 70 px less for a moment.
    rerender(written({ of: 'job', live: false }))
    await measure(frame, 70)
    expect(frame.scrollTop).toBe(900)
    fireEvent.scroll(frame)
    height = 1100
    rerender(written({ of: 'job' }))
    expect(frame.scrollTop).toBe(1000)
    fireEvent.scroll(frame)

    // A box measured elsewhere moves nobody.
    rerender(written({ of: 'job', live: false }))
    scrollTo(frame, 970)
    await measure(frame, 0)
    expect(frame.scrollTop).toBe(970)
  })

  it('leaves at its top the reader of what came after it was opened, and follows what has only begun', () => {
    // Opened over, on what holds its place: there is nothing to scroll, then a line or two, then all of it.
    height = 100
    const { rerender, unmount } = render(written({ of: 'job', live: false }))
    let frame = screen.getByTestId('frame')
    grow(130)
    grow(1200)
    rerender(written({ of: 'job' }))
    grow(1300)
    expect(frame.scrollTop).toBe(0)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
    unmount()

    // Opened with nothing in it yet, all of it is in sight: what is written then is followed.
    height = 100
    const { rerender: again } = render(written({ of: 'job', live: false }))
    frame = screen.getByTestId('frame')
    height = 300
    again(written({ of: 'job' }))
    expect(frame.scrollTop).toBe(200)
    grow(500)
    expect(frame.scrollTop).toBe(400)
  })

  it('follows it in what scrolls now, as it is written on: a panel made large meanwhile', () => {
    const inPanel = (large: boolean, live: boolean) => (
      <div data-testid="page" style={{ overflowY: 'auto' }}>
        <div data-testid="panel" style={{ overflowY: large ? 'auto' : 'visible' }}>
          <FollowEnd of="job" live={live}>
            <p>What is written</p>
          </FollowEnd>
        </div>
      </div>
    )
    const { rerender } = render(inPanel(false, true))
    grow(1000)
    expect(screen.getByTestId('page').scrollTop).toBe(900)
    fireEvent.scroll(screen.getByTestId('page'))
    rerender(inPanel(false, false))
    rerender(inPanel(true, false))
    rerender(inPanel(true, true))
    grow(1200)
    expect(screen.getByTestId('panel').scrollTop).toBe(1100)
    expect(screen.getByTestId('page').scrollTop).toBe(900)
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
