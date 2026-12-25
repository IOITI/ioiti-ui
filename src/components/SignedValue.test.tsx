import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { SignedValue } from './status.js'

describe('a signed value whose digits move to each new value', () => {
  it('is read as the value it shows, its moving digits hidden from screen readers', () => {
    const { container, rerender } = render(<SignedValue value={12.4} kind="money" animate />)

    const read = screen.getByText('+€12.40')
    expect(read).toHaveClass('sr-only')
    expect(read.parentElement).toHaveClass('text-positive')
    const shown = container.querySelector('[aria-hidden="true"]') as HTMLElement
    // The sign and the euro apart, then a place for each digit and for the point.
    expect([...shown.children].map((place) => place.textContent)).toEqual(['+€', '1', '2', '.', '4', '0'])

    rerender(<SignedValue value={-3.5} kind="money" animate />)
    expect(screen.getByText('−€3.50').parentElement).toHaveClass('text-negative')
  })

  it('is plain text when there is no value', () => {
    const { container } = render(<SignedValue value={null} kind="percent" animate />)

    expect(screen.getByText('—')).not.toHaveClass('sr-only')
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('is muted once stale, its sign kept, and said stale to a screen reader', () => {
    const { rerender } = render(<SignedValue value={-3.5} kind="percent" stale />)

    const shown = screen.getByText('−3.50%', { exact: false })
    expect(shown).toHaveClass('text-muted-foreground')
    expect(shown).not.toHaveClass('text-negative')
    expect(screen.getByText('(stale)', { exact: false })).toHaveClass('sr-only')

    rerender(<SignedValue value={12.4} kind="money" animate stale staleLabel="not updated" />)
    expect(screen.getByText('+€12.40').parentElement).toHaveClass('text-muted-foreground')
    expect(screen.getByText('(not updated)', { exact: false })).toHaveClass('sr-only')
  })
})

describe('a signed value in a locale', () => {
  it('is written as the locale writes an amount and a percentage, its sign a true minus', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <SignedValue value={1234.5} kind="money" />
        <SignedValue value={-3.5} kind="percent" />
      </IoitiProvider>,
    )
    expect(screen.getByText('+1 234,50 €').textContent).toBe('+1\u202f234,50\u00a0€')
    expect(screen.getByText('−3,50 %')).toHaveClass('text-negative')
  })
})
