import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IoitiProvider } from 'ioiti-ui'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { GalleryProviders } from '../GalleryProviders'
import { A_PAGE } from '../gallery-pages'
import { routes } from '../router'

describe('the Motion page', () => {
  it('moves a square along its way and back, never jumping nor coming from beyond it', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider appName="ioiti-ui">
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations/motion'] })} />
      </IoitiProvider>,
    )
    const button = await screen.findByRole('button', { name: 'springGentle' })
    const square = button.parentElement?.querySelector<HTMLElement>('.bg-foreground')
    if (!square) throw new Error('no square beside springGentle')
    const steps: string[] = []
    const observer = new MutationObserver(() => steps.push(square.style.left))
    observer.observe(square, { attributeFilter: ['style'] })

    await user.click(button)
    await waitFor(() => expect(square.style.left).toBe('100%'), { timeout: 3000 })
    const there = steps.length
    await user.click(button)
    await waitFor(() => expect(square.style.left).toBe('0%'), { timeout: 3000 })
    observer.disconnect()

    // Each step a share of its way (no overshoot: springGentle), and steps between its ends both ways.
    const shares = steps.map((left) => (/^\d+(\.\d+)?%$/.test(left) ? Number.parseFloat(left) : Number.NaN))
    expect(shares.filter((share) => !(share >= 0 && share <= 100)), steps.join(' ')).toEqual([])
    const between = (from: number, to?: number) => shares.slice(from, to).filter((share) => share > 5 && share < 95)
    expect(between(0, there).length).toBeGreaterThan(2)
    expect(between(there).length).toBeGreaterThan(2)
  }, A_PAGE)

  it('plays each layer on its stage: it comes, stays a moment, and is gone', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <GalleryProviders>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations/motion'] })} />
      </GalleryProviders>,
    )
    const table = await screen.findByRole('table', { name: 'How each layer arrives and leaves' })
    const plays = within(table).getAllByRole('button')
    expect(plays).toHaveLength(6)
    for (const play of [plays[0], plays[5]]) {
      await user.click(play)
      expect(container.querySelectorAll('[data-role]')).toHaveLength(1)
      await waitFor(() => expect(container.querySelector('[data-role]')).toBeNull(), { timeout: 4000 })
    }
  }, A_PAGE)

  it('reduces the motion of the whole gallery with its switch, and gives it back', async () => {
    const user = userEvent.setup()
    render(
      <GalleryProviders>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations/motion'] })} />
      </GalleryProviders>,
    )
    const reduce = await screen.findByRole('switch', { name: 'Motion reduced' })
    const said = () => document.documentElement.dataset.reducedMotion
    expect(said()).toBeUndefined()
    await user.click(reduce)
    expect(said()).toBe('always')
    await user.click(reduce)
    expect(said()).toBeUndefined()
  }, A_PAGE)
})
