import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { IoitiProvider } from './IoitiProvider.js'
import { ItemList } from './ItemList.js'
import { ErrorText } from './messages.js'
import { Panel } from './Panel.js'
import { QueryState } from './status.js'
import { Alert, AlertDescription } from './ui/alert.js'
import { Dialog } from './ui/settle-modal.js'
import { Skeleton } from './ui/skeleton.js'

const Refused = () => (
  <Alert tone="danger" id="refused">
    <AlertDescription>The deploy failed</AlertDescription>
  </Alert>
)
const page = (children: ReactNode) => <IoitiProvider appName="Shop">{children}</IoitiProvider>
/** What was drawn is there: what comes next comes later. */
const seen = () => act(async () => {})

describe('a message under a condition of the page', () => {
  const asked = fakeAnimations(null)
  /** Of the messages alone, whatever else moves. */
  const moved = () => asked.filter(({ box }) => box.textContent === 'The deploy failed' || box.textContent === 'Not saved')
  const last = () => moved().at(-1)!

  const column = (on: boolean, says = <Refused />) =>
    page(
      <div>
        <p>Before</p>
        {on && says}
        <p>After</p>
      </div>,
    )

  it('is simply there with its page, unfolds when it comes later', async () => {
    const first = render(column(true))
    await seen()
    expect(moved()).toEqual([])
    first.unmount()

    const { rerender } = render(column(false))
    await seen()
    rerender(column(true))
    expect(screen.getByRole('alert')).toHaveTextContent('The deploy failed')
    expect(last().frames[0]).toMatchObject({ opacity: 0 })
  })

  it('is out of the page at once when it goes, and folds away unread where it was', async () => {
    const { container, rerender } = render(column(true))
    await seen()
    rerender(column(false))
    await seen()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(container).toHaveTextContent('BeforeThe deploy failedAfter')
    const { box, end, frames } = last()
    expect(box).toHaveAttribute('inert')
    expect(box).toHaveAttribute('aria-hidden', 'true')
    // Another one may be there by now, of the same name.
    expect(box.querySelector('[id], [role]')).toBeNull()
    expect(frames[1]).toMatchObject({ opacity: 0 })
    end()
    expect(container).toHaveTextContent('BeforeAfter')
  })

  it('comes and goes the same where React draws a new part twice', async () => {
    const { container, rerender } = render(<StrictMode>{column(false)}</StrictMode>)
    await seen()
    rerender(<StrictMode>{column(true)}</StrictMode>)
    await seen()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    // The one asked for as React drew it the first time is stopped.
    expect(moved().filter(({ cancel }) => cancel.mock.calls.length === 0)).toHaveLength(1)
    act(() => last().end())
    rerender(<StrictMode>{column(false)}</StrictMode>)
    await seen()
    act(() => last().end())
    expect(container).toHaveTextContent('BeforeAfter')
  })

  it('goes with several at once, each folding in its place', async () => {
    const several = (on: boolean) => page(<div>{on && [<Refused key="a" />, <Refused key="b" />, <Refused key="c" />]}<p>After</p></div>)
    const { container, rerender } = render(several(true))
    await seen()
    rerender(several(false))
    await seen()
    expect(moved()).toHaveLength(3)
    act(() => moved().forEach(({ end }) => end()))
    expect(container).toHaveTextContent(/^After$/)
  })

  it('comes again while the one before folds: one is read', async () => {
    const { container, rerender } = render(column(true))
    await seen()
    rerender(column(false))
    await seen()
    const { end } = last()
    rerender(column(true))
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    end()
    expect(container).toHaveTextContent(/^BeforeThe deploy failedAfter$/)
  })

  it('goes with what it was in, or with what stood beside it', async () => {
    const { container, rerender } = render(page(<div>{[<p key="one">One</p>, <Refused key="alert" />]}</div>))
    await seen()
    rerender(page(<div>{[<p key="two">Two</p>]}</div>))
    await seen()
    expect(container).toHaveTextContent(/^Two$/)

    rerender(page(<Panel title="Orders"><Refused /></Panel>))
    await seen()
    rerender(page(<p>Three</p>))
    await seen()
    expect(container).toHaveTextContent(/^Three$/)
    expect(moved()).toEqual([])
  })

  it('comes with an answer, and later in it', async () => {
    const query = (data: { refused: boolean } | undefined) => ({ data, error: null, isPending: !data, isFetching: false, refetch: () => {} })
    const list = (data: { refused: boolean } | undefined) =>
      page(
        <QueryState query={query(data)} skeleton={<p>Wait</p>}>
          {(answer) => (
            <div>
              {answer.refused && <Refused />}
              <p>After</p>
            </div>
          )}
        </QueryState>,
      )
    const { rerender } = render(list(undefined))
    await seen()
    rerender(list({ refused: true }))
    await seen()
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(moved()).toEqual([])
    rerender(list({ refused: false }))
    await seen()
    act(() => last().end())
    rerender(list({ refused: true }))
    expect(moved()).toHaveLength(2)
  })

  it('comes with an answer in place of a skeleton the page draws itself', async () => {
    const answer = (waiting: boolean) => page(<div>{waiting ? <Skeleton className="h-20" /> : <Refused />}</div>)
    const { rerender } = render(answer(true))
    await seen()
    rerender(answer(false))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(moved()).toEqual([])
  })

  it('comes with a dialog, and later in it', async () => {
    const dialog = (open: boolean, on: boolean) =>
      page(
        <Dialog open={open} onOpenChange={() => {}} title="Deploy">
          <div>
            {on && <Refused />}
            <p>After</p>
          </div>
        </Dialog>,
      )
    const { rerender } = render(dialog(false, true))
    await seen()
    rerender(dialog(true, true))
    await seen()
    expect(moved()).toEqual([])
    rerender(dialog(true, false))
    await seen()
    expect(moved()).toHaveLength(1)
  })

  it('leaves a list that makes room itself to it', async () => {
    const list = (on: boolean) => page(<ItemList as="div">{[<p key="a">One</p>, on && <Refused key="refused" />]}</ItemList>)
    const { rerender } = render(list(false))
    await seen()
    rerender(list(true))
    await seen()
    const unfolds = moved().filter(({ box }) => box.hasAttribute('data-gliding'))
    expect(unfolds).toEqual([])
  })

  it('is as well the words of an action that failed', async () => {
    const said = <ErrorText>Not saved</ErrorText>
    const { container, rerender } = render(column(false, said))
    await seen()
    rerender(column(true, said))
    expect(last().frames[0]).toMatchObject({ opacity: 0 })
    rerender(column(false, said))
    await seen()
    expect(screen.queryByRole('alert')).toBeNull()
    act(() => last().end())
    expect(container).toHaveTextContent('BeforeAfter')
  })
})

describe('an alert dismissed', () => {
  const asked = fakeAnimations(null)

  it('says so once it has folded', async () => {
    const onDismiss = vi.fn()
    render(page(<div><Alert dismissible onDismiss={onDismiss}>Read</Alert><p>After</p></div>))
    await seen()
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByRole('status')).toBeNull()
    expect(onDismiss).not.toHaveBeenCalled()
    act(() => asked.at(-1)!.end())
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('says nothing once its page is gone', async () => {
    const onDismiss = vi.fn()
    const { rerender } = render(page(<div><Alert dismissible onDismiss={onDismiss}>Read</Alert><p>After</p></div>))
    await seen()
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    const { end } = asked.at(-1)!
    rerender(page(<p>Elsewhere</p>))
    end()
    expect(onDismiss).not.toHaveBeenCalled()
  })
})

it('comes and goes at once where nothing can be animated, dismissed or not', async () => {
  const onDismiss = vi.fn()
  const { container } = render(page(<div><Alert dismissible onDismiss={onDismiss}>Read</Alert><p>After</p></div>))
  await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
  expect(container).toHaveTextContent(/^After$/)
  expect(onDismiss).toHaveBeenCalledTimes(1)
})
