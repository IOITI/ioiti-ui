import { act, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { ProgressBar } from './ProgressBar.js'
import { WorkState } from './WorkState.js'

type State = 'running' | 'done' | 'failed'

const run = (state: State, over: { doneText?: string; children?: ReactNode } = {}) => (
  <WorkState
    pending={state === 'running'}
    done={state === 'done'}
    doneText={over.doneText}
    work={
      <>
        <ProgressBar label="Reading the orders" value={42} max={120} valueText="42 of 120 days" />
        <button type="button">Stop</button>
      </>
    }
  >
    {over.children ?? <h2>{state === 'failed' ? 'It failed' : 'The report'}</h2>}
  </WorkState>
)

/** The bar of the work, in reach or not. */
const bar = () => screen.queryByRole('progressbar', { hidden: true })
const said = () => document.querySelector('[data-ioiti-announcer="polite"]')?.textContent ?? ''

describe('work that leaves something', () => {
  // jsdom, which draws nothing, has no `animate`: here what is asked of it ends a moment later (framer-motion asks it too).
  const animate = vi.fn(() => {
    const one: { cancel: () => void; onfinish: (() => void) | null } = { cancel: () => {}, onfinish: null }
    setTimeout(() => one.onfinish?.(), 20)
    return one
  })
  beforeEach(() => {
    Element.prototype.animate = animate as unknown as Element['animate']
  })
  afterEach(() => {
    animate.mockClear()
    Reflect.deleteProperty(Element.prototype, 'animate')
    document.querySelectorAll('[data-ioiti-announcer]').forEach((region) => (region.textContent = ''))
  })

  it('shows the work while it runs, and nothing of what it will leave', async () => {
    const { container } = render(run('running'))
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '42 of 120 days')
    expect(screen.queryByRole('heading')).toBeNull()
    await expectAccessible(container)
  })

  it('has its result in the page at once as it ends well, its bar filling to its end before it goes', async () => {
    const { container, rerender } = render(run('running'))
    rerender(run('done'))
    expect(screen.getByRole('heading', { name: 'The report' })).toBeInTheDocument()
    // The work as it was last drawn, for the eye alone.
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(bar()).toHaveAttribute('aria-valuenow', '120')
    expect(bar()?.firstElementChild).toHaveStyle({ width: '100%' })
    expect(bar()?.parentElement?.querySelector('svg path')).toHaveAttribute('d', 'M4 12l5 5L20 6')
    expect(screen.queryByText('42 of 120 days')).toBeNull()
    await expectAccessible(container)

    await waitFor(() => expect(bar()).toBeNull())
    expect(animate).toHaveBeenCalled()
  })

  it('fills no bar once it failed or was stopped', async () => {
    const { rerender } = render(run('running', { doneText: 'All read' }))
    rerender(run('failed', { doneText: 'All read' }))
    expect(screen.getByRole('heading', { name: 'It failed' })).toBeInTheDocument()
    expect(bar()).toHaveAttribute('aria-valuenow', '42')
    await waitFor(() => expect(bar()).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 60))
    expect(said()).not.toBe('All read')
  })

  it('is its result alone, at once, once it was over before it was shown', () => {
    render(run('done'))
    expect(screen.getByRole('heading', { name: 'The report' })).toBeInTheDocument()
    expect(bar()).toBeNull()
    expect(animate).not.toHaveBeenCalled()
  })

  it('says once that it has ended well, in the words given or in the language of the provider', async () => {
    const { rerender, unmount } = render(run('running', { doneText: 'Report ready' }))
    rerender(run('done', { doneText: 'Report ready' }))
    await waitFor(() => expect(said()).toBe('Report ready'))
    unmount()

    const inFrench = (state: State) => (
      <IoitiProvider locale="fr-FR" messages={fr}>
        {run(state)}
      </IoitiProvider>
    )
    const { rerender: again } = render(inFrench('running'))
    again(inFrench('done'))
    await waitFor(() => expect(said()).toBe('Terminé'))
  })

  it('gives the focus to what it leaves, where a button of the work had it, and leaves it alone elsewhere', () => {
    const { rerender } = render(run('running'))
    act(() => screen.getByRole('button', { name: 'Stop' }).focus())
    rerender(run('done'))
    expect(document.activeElement).toContainElement(screen.getByRole('heading', { name: 'The report' }))

    act(() => (document.activeElement as HTMLElement).blur())
    rerender(run('running'))
    rerender(run('done'))
    expect(document.body).toHaveFocus()
  })

  it('keeps a press meant for its buttons, a moment late, from what is under them', () => {
    const { rerender } = render(run('running'))
    rerender(run('done'))
    const stop = screen.getByText('Stop')
    const frame = stop.closest('[aria-hidden="true"]')
    expect(stop.closest('[inert]')?.parentElement).toBe(frame)
    expect(frame).not.toHaveAttribute('inert')
  })

  it('shows the work again as it starts again, in reach', async () => {
    const { rerender } = render(run('running'))
    rerender(run('done'))
    rerender(run('running'))
    expect(screen.queryByRole('heading')).toBeNull()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42')
    expect(screen.getByRole('button', { name: 'Stop' }).closest('[inert]')).toBeNull()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stop' }).closest('[style]')).toHaveStyle({ opacity: '1' }))
  })
})
