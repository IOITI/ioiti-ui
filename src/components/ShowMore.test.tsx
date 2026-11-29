import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { ShowMore } from './ShowMore.js'

describe('what is shown of a list cut short', () => {
  it('says how many of how many, and shows them all on its button, which says the list is not whole', async () => {
    const user = userEvent.setup()
    const all = vi.fn()
    render(
      <>
        <ul id="changes"><li>One</li></ul>
        <ShowMore shown={30} total={1412} controls="changes" onShowAll={all} onShowFewer={() => {}} />
      </>,
    )
    expect(screen.getByText('30 of 1,412 shown.')).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Show all 1,412' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', 'changes')
    await user.click(button)
    expect(all).toHaveBeenCalledOnce()
    await expectAccessible()
  })

  it('offers the first ones alone again once all are shown, and draws nothing where there is no going back', async () => {
    const user = userEvent.setup()
    const fewer = vi.fn()
    const { rerender, container } = render(<ShowMore shown={12} total={12} onShowAll={() => {}} onShowFewer={fewer} />)
    expect(screen.getByText('All 12 shown.')).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Show fewer' })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await user.click(button)
    expect(fewer).toHaveBeenCalledOnce()

    rerender(<ShowMore shown={12} total={12} onShowAll={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('is a line of the page\'s own words and no button, for a list with no more to bring', () => {
    render(<ShowMore shown={30} total={412}>The newest 30 of 412 days.</ShowMore>)
    expect(screen.getByText('The newest 30 of 412 days.')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says it in French, its figures as French writes them', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <ShowMore shown={30} total={1412} onShowAll={() => {}} />
      </IoitiProvider>,
    )
    expect(screen.getByText(/affichés/).textContent).toBe('30 sur 1 412 affichés.')
    expect(screen.getByRole('button').textContent).toBe('Tout afficher (1 412)')
  })
})
