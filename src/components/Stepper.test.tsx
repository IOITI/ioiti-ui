import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { StepPanels, Stepper } from './ui/stepper.js'
import type { Step } from './ui/stepper.js'

const steps = (current: number) => (
  <StepPanels current={current} className="p-4">
    <label>
      Customer <input />
    </label>
    <label>
      Items <input />
    </label>
  </StepPanels>
)

describe('the panels of a task in steps', () => {
  it('shows the current one alone, in the page’s box', () => {
    const { container } = render(steps(0))
    expect(screen.getByLabelText('Customer')).toBeInTheDocument()
    expect(screen.queryByLabelText('Items')).toBeNull()
    expect(container.firstElementChild).toHaveClass('p-4')
  })

  it('has the next one in the page, and in use, at once: it waits for the one that leaves no longer', async () => {
    const { rerender } = render(steps(0))
    rerender(steps(1))
    expect(screen.getByLabelText('Items').closest('[inert]')).toBeNull()
    expect(screen.getByLabelText('Customer').closest('[inert]')).toHaveAttribute('aria-hidden', 'true')
    await waitFor(() => expect(screen.queryByLabelText('Customer')).toBeNull())
    expect(screen.getByLabelText('Items')).toBeInTheDocument()
  })
})

describe('steps that follow one another', () => {
  const STEPS = [{ title: 'Customer' }, { title: 'Items' }, { title: 'Review' }]

  it('are told by their place, and those done alone can be gone back to', async () => {
    const chosen = vi.fn()
    const { container } = render(<Stepper steps={STEPS} current={1} onStepChange={chosen} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Customer (completed)' }))
    expect(chosen).toHaveBeenCalledWith(0)
    expect(screen.getAllByRole('listitem').map((item) => item.getAttribute('aria-current'))).toEqual([null, 'step', null])
    await expectAccessible(container)
  })

  it('can each be chosen, in any order, where the page says so', async () => {
    const chosen = vi.fn()
    render(<Stepper steps={STEPS} current={0} onStepChange={chosen} navigable="all" />)
    await userEvent.click(screen.getByRole('button', { name: /Review$/ }))
    expect(chosen).toHaveBeenCalledWith(2)
  })
})

describe('steps told where they stand', () => {
  const CHECKS: Step[] = [
    { title: 'Catalogue', state: 'complete', description: 'Read an hour ago', content: 'Its 36 categories.' },
    { title: 'Prices', state: 'warning', description: '2 to look at', action: <button type="button">See them</button>, content: 'Two prices are nil.' },
    { title: 'Pictures', state: 'skipped', content: 'None was asked for.' },
    { title: 'Publish', state: 'current', action: <button type="button">Publish now</button>, content: 'What goes online.' },
  ]
  function Checks({ steps = CHECKS, at = 1 }: { steps?: Step[]; at?: number }) {
    const [open, setOpen] = useState(at)
    return <Stepper steps={steps} current={open} onStepChange={setOpen} navigable="all" orientation="vertical" />
  }
  const title = (name: string | RegExp) => screen.getByRole('button', { name })

  it.each([
    ['running', 'Prices (under way)'],
    ['warning', 'Prices (to look at)'],
    ['failed', 'Prices (failed)'],
    ['outdated', 'Prices (out of date)'],
    ['skipped', 'Prices (skipped)'],
    ['complete', 'Prices (completed)'],
    ['current', '1Prices'],
    ['upcoming', '1Prices'],
  ] as const)('say it in words, not by their icon alone: %s', (state, name) => {
    // Its number is read before the title of a step that has nothing told of it.
    render(<Stepper steps={[{ title: 'Prices', state }]} current={-1} onStepChange={() => {}} navigable="all" />)
    expect(title(name)).toBeInTheDocument()
  })

  it('open one at a time on what they hold, and fold from the same title', async () => {
    const { container } = render(<Checks />)
    const prices = title('Prices (to look at)')
    expect(prices).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(prices.getAttribute('aria-controls')!)).toHaveTextContent('Two prices are nil.')
    expect(prices.closest('li')).toHaveAttribute('aria-current', 'step')
    await expectAccessible(container)

    await userEvent.click(title('Publish'))
    expect(screen.getByText('What goes online.')).toBeInTheDocument()
    expect(prices).toHaveAttribute('aria-expanded', 'false')
    expect(prices).not.toHaveAttribute('aria-controls')
    await waitFor(() => expect(screen.queryByText('Two prices are nil.')).toBeNull())

    await userEvent.click(title('Publish'))
    await waitFor(() => expect(screen.queryByText('What goes online.')).toBeNull())
    expect(container.querySelector('[aria-current]')).toBeNull()
  })

  it('keep their action in sight, open or not, out of the title that opens them', () => {
    render(<Checks at={-1} />)
    const see = screen.getByRole('button', { name: 'See them' })
    expect(within(title('Prices (to look at)')).queryByText('See them')).toBeNull()
    expect(see.closest('li')).toHaveTextContent('2 to look at')
    expect(screen.getByRole('button', { name: 'Publish now' })).toBeInTheDocument()
  })

  it('open only where they hold something', () => {
    render(<Checks steps={[...CHECKS, { title: 'Tell the team', state: 'upcoming', description: 'By mail' }]} />)
    expect(screen.queryByRole('button', { name: /Tell the team/ })).toBeNull()
    expect(screen.getByText('Tell the team').closest('li')).toHaveTextContent('By mail')
  })

  it('are read alone where nothing is told of a choice', () => {
    render(<Stepper steps={CHECKS} current={1} orientation="vertical" />)
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['See them', 'Publish now'])
    expect(screen.getByText('Two prices are nil.')).toBeInTheDocument()
  })
})
