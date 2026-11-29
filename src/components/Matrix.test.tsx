import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LinkProvider } from './LinkProvider.js'
import { Matrix } from './Matrix.js'

const STOPS = [
  { id: 's1', label: 'Stop 1%' },
  { id: 's2', label: 'Stop 2%' },
]
const TARGETS = [
  { id: 't1', label: 'Target 2%' },
  { id: 't2', label: 'Target 4%' },
  { id: 't3', label: 'Target 6%' },
]
const RESULTS: Record<string, number | null> = { 's1:t1': 4, 's1:t2': -2, 's1:t3': 0, 's2:t1': 8, 's2:t2': -8, 's2:t3': null }
const result = (row: string, column: string) => RESULTS[`${row}:${column}`]
const tintOf = (element: HTMLElement) => element.style.getPropertyValue('--matrix-tint')

describe('a matrix of figures', () => {
  it('is a table: a heading for each column and each row, a figure in each cell, a word where there is none', async () => {
    render(<Matrix aria-label="Result by stop and target" rows={STOPS} columns={TARGETS} value={result} corner="Stop ↓ · Target →" />)
    const table = screen.getByRole('table', { name: 'Result by stop and target' })
    expect(within(table).getAllByRole('columnheader').map((heading) => heading.textContent)).toEqual(['Stop ↓ · Target →', 'Target 2%', 'Target 4%', 'Target 6%'])
    expect(within(table).getAllByRole('rowheader').map((heading) => heading.textContent)).toEqual(['Stop 1%', 'Stop 2%'])
    expect(screen.getByRole('row', { name: 'Stop 1% 4 −2 0' })).toBeInTheDocument()
    // Nothing there: a dash for the eye, its meaning for a screen reader.
    expect(screen.getByRole('row', { name: 'Stop 2% 8 −8 No data' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    await expectAccessible()
  })

  it('tints each cell by its sign and its size against the largest, and leaves zero clear', () => {
    render(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} />)
    const cell = (text: string) => screen.getByText(text, { selector: 'span' })
    // 8 is the largest: the strongest tint, 40 %. 4 is half of it. What is below zero is written with a true minus.
    expect(tintOf(cell('8'))).toBe('color-mix(in oklab, var(--chart-positive) 40%, transparent)')
    expect(tintOf(cell('4'))).toBe('color-mix(in oklab, var(--chart-positive) 20%, transparent)')
    expect(tintOf(cell('−8'))).toBe('color-mix(in oklab, var(--chart-negative) 40%, transparent)')
    expect(tintOf(cell('−2'))).toBe('color-mix(in oklab, var(--chart-negative) 10%, transparent)')
    expect(tintOf(cell('0'))).toBe('')
  })

  it('tints from its least figure to its most in one quiet tone, where its figures have no sign that means something', () => {
    const counts: Record<string, number> = { 's1:t1': 10, 's1:t2': 20, 's1:t3': 30, 's2:t1': 30, 's2:t2': 15, 's2:t3': 10 }
    render(<Matrix aria-label="Trades" scale="unsigned" rows={STOPS} columns={TARGETS} value={(row, column) => counts[`${row}:${column}`]} />)
    const tints = screen.getAllByText(/^\d+$/, { selector: 'span' }).map(tintOf)
    expect(tints).toEqual([
      '',
      'color-mix(in oklab, var(--foreground) 6%, transparent)',
      'color-mix(in oklab, var(--foreground) 12%, transparent)',
      'color-mix(in oklab, var(--foreground) 12%, transparent)',
      'color-mix(in oklab, var(--foreground) 3%, transparent)',
      '',
    ])
  })

  it('writes a figure as the page asks, and sets one cell apart with a word a screen reader hears', () => {
    render(
      <Matrix
        aria-label="Result"
        rows={STOPS}
        columns={TARGETS}
        value={result}
        format={(figure) => `${figure > 0 ? '+' : ''}${figure} %`}
        marked={{ row: 's2', column: 't1', label: 'Best' }}
      />,
    )
    const best = screen.getByText('+8 %', { selector: 'span.block' })
    expect(best).toHaveClass('ring-2')
    expect(best).toHaveTextContent('+8 %, Best')
    expect(screen.getByText('+4 %', { selector: 'span.block' })).not.toHaveClass('ring-2')
  })

  it('makes each cell a button where it does something, named by its figure, its row and its column; none while an action is under way', async () => {
    const user = userEvent.setup()
    const pressed = vi.fn()
    const { rerender } = render(
      <Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} marked={{ row: 's2', column: 't1', label: 'Best' }} onCellPress={pressed} />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(5)
    await user.click(screen.getByRole('button', { name: '−2: Stop 1%, Target 4%' }))
    expect(pressed).toHaveBeenCalledWith('s1', 't2')
    // What it shows comes first in its name, and what sets it apart is said.
    expect(screen.getByRole('button', { name: '8, Best: Stop 2%, Target 2%' })).toHaveTextContent(/^8$/)
    await expectAccessible()

    rerender(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} onCellPress={pressed} pending />)
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled()
  })

  it('makes each cell a link where it leads somewhere, drawn by the application\'s', () => {
    render(
      <LinkProvider component={({ href, ...props }: { href: string }) => <a data-app-link href={`/app${href}`} {...props} />}>
        <Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} cellHref={(row, column) => `/runs/${row}-${column}`} onCellPress={() => {}} />
      </LinkProvider>,
    )
    const link = screen.getByRole('link', { name: '4: Stop 1%, Target 2%' })
    expect(link).toHaveAttribute('href', '/app/runs/s1-t1')
    expect(link).toHaveAttribute('data-app-link')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('writes its figures and names its cells as French does', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <Matrix aria-label="Résultat" rows={STOPS} columns={TARGETS} value={(row, column) => (row === 's1' && column === 't1' ? 1234.5 : null)} onCellPress={() => {}} />
      </IoitiProvider>,
    )
    const button = screen.getByRole('button')
    // Not a whole figure: written to two decimals.
    expect(button.textContent).toBe('1\u202f234,50')
    expect(button.getAttribute('aria-label')).toBe('1\u202f234,50\u00a0: Stop 1%, Target 2%')
    expect(screen.getAllByText('Aucune donnée')).toHaveLength(5)
  })
})
