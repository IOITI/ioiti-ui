// The shell's parts that change together: the sidebar folding, the trail a step further, a sign-in's next form.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Breadcrumb } from '../components/ui/breadcrumb.js'
import { Sidebar } from '../components/ui/sidebar.js'
import { Stepper } from '../components/ui/stepper.js'
import { fakeAnimations } from '../test/animations.js'
import { AuthLayout } from './AuthLayout.js'

describe('the sidebar folding', () => {
  const asked = fakeAnimations()

  it('lets its words go together, each entry named by its words still', async () => {
    const user = userEvent.setup()
    render(<Sidebar activeId="a" sections={[{ title: 'Shop', items: [{ id: 'a', label: 'Orders', icon: null, badge: 12 }] }]} />)
    expect(screen.getByText('Shop')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /collapse/i }))
    expect(screen.getByRole('button', { name: /Orders/ })).toHaveAccessibleName(/12/)
    await waitFor(() => expect(screen.queryByText('Shop')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('12')).not.toBeInTheDocument())
    expect(asked).toBeDefined()
  })
})

describe('a trail a step further', () => {
  it('keeps the steps that stay, the new one coming', () => {
    const [home, orders] = [{ label: 'Home', href: '/' }, { label: 'Orders', href: '/orders' }]
    const { rerender } = render(<Breadcrumb items={[home, orders]} />)
    const step = screen.getByText('Home').closest('li')
    rerender(<Breadcrumb items={[home, orders, { label: 'Order 12' }]} />)
    expect(screen.getByText('Home').closest('li')).toBe(step)
    expect(screen.getByText('Order 12').closest('li')!.style.opacity).toBe('0')
    expect(screen.getByText('Order 12').closest('[aria-current="page"]')).not.toBeNull()
  })
})

describe('a step that is done', () => {
  it('gives its number up to its check', async () => {
    const steps = [{ title: 'Cart' }, { title: 'Payment' }]
    const { container, rerender } = render(<Stepper steps={steps} current={0} />)
    expect(screen.getByText('1')).toBeInTheDocument()
    rerender(<Stepper steps={steps} current={1} />)
    expect(container.querySelectorAll('svg')).toHaveLength(1)
    await waitFor(() => expect(screen.queryByText('1')).not.toBeInTheDocument())
  })
})

describe('a sign-in in steps', () => {
  it('has the next form in use at once, the one before it out of reach', async () => {
    const form = (step: number) => (
      <AuthLayout title="Shop" step={step} themeToggle={false}>
        <label>
          {step === 0 ? 'Password' : 'Code'}
          <input />
        </label>
      </AuthLayout>
    )
    const { rerender } = render(form(0))
    const first = screen.getByLabelText('Password')
    rerender(form(1))
    expect(screen.getByLabelText('Code')).toBeEnabled()
    expect(first.closest('[inert]')).not.toBeNull()
    await waitFor(() => expect(screen.queryByLabelText('Password')).not.toBeInTheDocument())
  })
})
