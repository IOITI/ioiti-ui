import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StepPanels } from './ui/stepper.js'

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
