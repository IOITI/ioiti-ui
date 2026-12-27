import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { useFollowEnd } from '../lib/follow-end.js'
import { glideSize } from '../lib/gliding-size.js'
import { fr } from '../locales/fr.js'
import { FollowEnd } from './FollowEnd.js'
import { IoitiProvider } from './IoitiProvider.js'

// jsdom lays nothing out: a frame of 100 px, or as high as the test says, over what is written, as tall as it says too.
let height = 0
let room = 100
let grew: (() => void)[] = []
beforeEach(() => {
  height = 1000
  room = 100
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
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(() => room)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.documentElement.scrollTop = 0
})

const grow = (to: number) => {
  height = to
  act(() => grew.forEach((told) => told()))
}
/** A few of the browser's frames pass, in which nothing changes its size. */
const frames = () =>
  act(async () => {
    for (let left = 3; left > 0; left -= 1) await new Promise(requestAnimationFrame)
  })
const scrollTo = (frame: HTMLElement, top: number) => {
  frame.scrollTop = top
  fireEvent.scroll(frame)
}
/**
 * A box in it, or beside it, glides from 100 px to *less*: at its new height for a moment, the browser takes the view up to
 * the foot there is then.
 */
const measure = async (frame: HTMLElement, less: number) => {
  const box = document.body.appendChild(document.createElement('div'))
  box.style.height = `${100 - less}px`
  box.animate = () => ({ cancel: () => {} }) as unknown as Animation
  glideSize(box, 'height', 100)
  frame.scrollTop = Math.min(frame.scrollTop, height - 100 - less)
  await act(() => Promise.resolve())
  box.remove()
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

    // Let go of by a few lines, the reader stays at theirs, led nowhere.
    scrollTo(frame, 1090)
    await measure(frame, 23)
    expect(frame.scrollTop).toBe(1090)
    fireEvent.scroll(frame)
    grow(1300)
    expect(frame.scrollTop).toBe(1090)

    // On its way there by the button, it goes on from where it was.
    await user.click(screen.getByRole('button', { name: 'Latest' }))
    await waitFor(() => expect(frame.scrollTop).toBeGreaterThan(1160))
    await measure(frame, 80)
    fireEvent.scroll(frame)
    await waitFor(() => expect(frame.scrollTop).toBe(1200))
    grow(1400)
    expect(frame.scrollTop).toBe(1300)
  })

  it('leaves the page its own scroll, not told yet as a box is measured, lower or not', async () => {
    for (const less of [0, 60]) {
      const { unmount } = render(written())
      const frame = screen.getByTestId('frame')
      grow(1000)
      fireEvent.scroll(frame)
      // Led to a question further up, by the page: the browser tells of it at its next frame.
      frame.scrollTop = 500
      await measure(frame, less)
      expect(frame.scrollTop).toBe(500)
      fireEvent.scroll(frame)
      grow(1200)
      expect(frame.scrollTop).toBe(500)
      expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
      unmount()
    }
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

    // Stopped at a press, all that React does for it is done at once, before the box is measured.
    act(() => rerender(written({ of: 'job', live: false })))
    await measure(frame, 70)
    expect(frame.scrollTop).toBe(1000)

    // A few lines above it, one stays there too.
    scrollTo(frame, 970)
    await measure(frame, 70)
    expect(frame.scrollTop).toBe(970)
  })

  it('shows all of what it ends with, as that comes to its height, and leaves the view there after', async () => {
    const { rerender } = render(written({ of: 'job' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    /** Its last lines come with its end, in a list that glides to its new height. */
    const list = screen.getByText('What is written')
    const end = () => {
      rerender(written({ of: 'job', live: false }))
      list.setAttribute('data-gliding', '')
    }
    end()
    grow(1040)
    expect(frame.scrollTop).toBe(940)
    fireEvent.scroll(frame)
    // More than a view of it: it is what is followed all the same.
    grow(1300)
    expect(frame.scrollTop).toBe(1200)
    fireEvent.scroll(frame)
    await frames()
    grow(1305)
    expect(frame.scrollTop).toBe(1205)
    list.removeAttribute('data-gliding')
    grow(1310)
    expect(frame.scrollTop).toBe(1210)
    fireEvent.scroll(frame)
    // Over: what the reader opens in it later leaves the view where it is.
    await frames()
    grow(1400)
    expect(frame.scrollTop).toBe(1210)

    // So does it where the last of it got shorter: it is at its very height a frame before its end, which nothing tells of.
    rerender(written({ of: 'job' }))
    fireEvent.scroll(frame)
    end()
    await frames()
    list.removeAttribute('data-gliding')
    await frames()
    grow(1500)
    expect(frame.scrollTop).toBe(1300)

    // The reader who scrolls up meanwhile is left there, by a line as by a page.
    rerender(written({ of: 'job' }))
    grow(1400)
    fireEvent.scroll(frame)
    end()
    grow(1420)
    expect(frame.scrollTop).toBe(1320)
    fireEvent.scroll(frame)
    scrollTo(frame, 1300)
    grow(1440)
    expect(frame.scrollTop).toBe(1300)
  })

  it('follows a question asked as the field under it gets lower again, before its answer begins', async () => {
    const { rerender } = render(written({ of: 'first' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    rerender(written({ of: 'first', live: false }))
    await frames()
    // What was written on several lines is sent: the frame above takes the room back, a frame of the browser's after another,
    // which brings the view up to the foot there is by then, and tells of it at the next one.
    for (room of [110, 120]) {
      frame.scrollTop = 1000 - room
      grow(1000)
      if (room === 110) fireEvent.scroll(frame)
    }
    height = 1080
    rerender(written({ of: 'second', live: false }))
    fireEvent.scroll(frame)
    grow(1080)
    rerender(written({ of: 'second' }))
    grow(1100)
    expect(frame.scrollTop).toBe(980)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('goes on following a reader who has not left it, however tall what comes between two answers', async () => {
    const { rerender } = render(written({ of: 'job' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    rerender(written({ of: 'job', live: false }))
    await frames()
    // More than a view, at once or by parts.
    grow(1250)
    grow(1330)
    expect(frame.scrollTop).toBe(900)
    rerender(written({ of: 'job' }))
    grow(1340)
    expect(frame.scrollTop).toBe(1240)
  })

  it('leaves the reader who went up by a line, once it was over, where they are as it is written on', async () => {
    const { rerender } = render(written({ of: 'job' }))
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    rerender(written({ of: 'job', live: false }))
    await frames()
    scrollTo(frame, 870)
    rerender(written({ of: 'job' }))
    grow(1040)
    expect(frame.scrollTop).toBe(870)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
  })

  it('opens where the page shows it, one that ended elsewhere before it came', () => {
    function Conversations({ of, live }: { of?: string; live: boolean }) {
      const { ref } = useFollowEnd({ of, live })
      return <div data-testid="frame" style={{ overflowY: 'auto' }}>{of && <p key={of} ref={ref}>What is written</p>}</div>
    }
    const { rerender } = render(<Conversations of="first" live />)
    const frame = screen.getByTestId('frame')
    grow(1000)
    expect(frame.scrollTop).toBe(900)
    // The next one loads, and it is over: the page shows it from its top.
    rerender(<Conversations live={false} />)
    frame.scrollTop = 0
    rerender(<Conversations of="second" live={false} />)
    grow(1000)
    expect(frame.scrollTop).toBe(0)
  })

  it('shows what was just asked, whether it is being written yet or not, and however tall it comes', () => {
    // Opened over, all in sight. Asked, a question takes its place there a moment before its answer begins.
    for (const [question, asked] of [[160, 'second'], [160, 'first'], [700, 'second']] as const) {
      height = 90
      const { rerender, unmount } = render(written({ of: 'first', live: false }))
      const frame = screen.getByTestId('frame')
      height = question
      rerender(written({ of: asked, live: false }))
      grow(question)
      rerender(written({ of: asked }))
      expect(frame.scrollTop).toBe(question - 100)
      grow(question + 200)
      expect(frame.scrollTop).toBe(question + 100)
      unmount()
    }
  })

  it('follows what begins again once cleared, for one who had read the one before from its top', () => {
    for (const first of [false, true]) {
      height = 1200
      const { rerender, unmount } = render(written({ of: 'log', live: false }))
      const frame = screen.getByTestId('frame')
      grow(1200)
      // Cleared as it begins to be written, or before it does.
      height = 60
      if (first) grow(60)
      rerender(written({ of: 'log' }))
      grow(300)
      expect(frame.scrollTop).toBe(200)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      unmount()
    }
  })

  it('follows what is cleared as it is written, its way back gone with what was there', async () => {
    render(written())
    const frame = screen.getByTestId('frame')
    grow(1000)
    fireEvent.scroll(frame)
    scrollTo(frame, 0)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
    grow(60)
    await waitFor(() => expect(screen.queryByRole('button')).not.toBeInTheDocument())
    grow(300)
    expect(frame.scrollTop).toBe(200)
  })

  it('opens another one in an element of its own as the first: where the page shows it', () => {
    function Conversations({ of, live }: { of: string; live: boolean }) {
      const { ref, away } = useFollowEnd({ of, live })
      return (
        <div data-testid="frame" style={{ overflowY: 'auto' }}>
          <p key={of} ref={ref}>What is written</p>
          {away && <button type="button">Latest</button>}
        </div>
      )
    }
    // The window itself, all of it in sight, is always at its foot: nothing to do with them.
    document.documentElement.scrollTop = 900
    const { rerender } = render(<Conversations of="first" live={false} />)
    const frame = screen.getByTestId('frame')
    grow(1000)
    // Both read before: nothing loads between them. It goes on by itself, its reader at its top.
    rerender(<Conversations of="second" live={false} />)
    grow(1000)
    rerender(<Conversations of="second" live />)
    grow(1200)
    expect(frame.scrollTop).toBe(0)
    expect(screen.getByRole('button', { name: 'Latest' })).toBeInTheDocument()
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
