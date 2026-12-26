import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { fakeAnimations } from '../test/animations.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LinkProvider } from './LinkProvider.js'
import { Matrix } from './Matrix.js'
import type { MatrixMark } from './Matrix.js'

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

  it('writes a second line under a figure, part of the cell\'s name, and under a cell with nothing too', async () => {
    const days: Record<string, string> = { 's1:t1': '5 of 7 up', 's2:t3': 'no day' }
    render(
      <Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} detail={(row, column) => days[`${row}:${column}`]} onCellPress={() => {}} />,
    )
    const cell = screen.getByRole('button', { name: '4, 5 of 7 up: Stop 1%, Target 2%' })
    expect(cell).toHaveTextContent('45 of 7 up')
    expect(within(cell).getByText('5 of 7 up')).toHaveClass('text-xs', 'text-muted-foreground')
    // Neither line breaks where the table is wider than its frame: the column widens, and the frame scrolls.
    expect(cell).toHaveClass('whitespace-nowrap')
    // A cell without one is its figure alone, as before.
    expect(screen.getByRole('button', { name: '8: Stop 2%, Target 2%' })).toHaveTextContent(/^8$/)
    // Nothing there: its word, then what the page says of it.
    expect(screen.getByRole('row', { name: /^Stop 2% .* No data\s*no day$/ })).toBeInTheDocument()
    await expectAccessible()
  })

  it('writes a figure that rests on too little without a tint, and leaves it out of what the strongest tint stands for', () => {
    // 8 and −8 rest on too little: 4 is then the largest figure there is to compare.
    const few = (row: string) => row === 's2'
    render(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} isCellMuted={few} />)
    const cell = (text: string) => screen.getByText(text, { selector: 'span' })
    expect(tintOf(cell('8'))).toBe('')
    expect(cell('8')).toHaveClass('text-muted-foreground')
    expect(tintOf(cell('−8'))).toBe('')
    expect(tintOf(cell('4'))).toBe('color-mix(in oklab, var(--chart-positive) 40%, transparent)')
    expect(cell('4')).not.toHaveClass('text-muted-foreground')
    expect(tintOf(cell('−2'))).toBe('color-mix(in oklab, var(--chart-negative) 20%, transparent)')
  })

  it('sets several cells apart, each with its word', () => {
    render(
      <Matrix
        aria-label="Result"
        rows={STOPS}
        columns={TARGETS}
        value={result}
        marked={[
          { row: 's2', column: 't1', label: 'Stands apart' },
          { row: 's2', column: 't2', label: 'Stands apart' },
        ]}
        onCellPress={() => {}}
      />,
    )
    expect(screen.getByRole('button', { name: '8, Stands apart: Stop 2%, Target 2%' })).toHaveClass('ring-2')
    expect(screen.getByRole('button', { name: '−8, Stands apart: Stop 2%, Target 4%' })).toHaveClass('ring-2')
    expect(screen.getByRole('button', { name: '4: Stop 1%, Target 2%' })).not.toHaveClass('ring-2')
  })

  it('says which cell is chosen: pressed where cells are buttons, and no cell says so unless the page chooses', async () => {
    const { rerender } = render(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} onCellPress={() => {}} />)
    for (const button of screen.getAllByRole('button')) expect(button).not.toHaveAttribute('aria-pressed')

    rerender(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} onCellPress={() => {}} selected={null} />)
    for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('aria-pressed', 'false')

    rerender(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} onCellPress={() => {}} selected={{ row: 's1', column: 't2' }} />)
    const chosen = screen.getByRole('button', { name: '−2: Stop 1%, Target 4%', pressed: true })
    // A bar along its foot, not the ring of a cell set apart.
    expect(chosen).toHaveClass('bg-[linear-gradient(to_top,var(--foreground)_3px,transparent_3px)]', 'bg-(--matrix-tint)')
    expect(chosen).not.toHaveClass('ring-2')
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1)
    await expectAccessible()

    // A cell that leads somewhere, or does nothing, is the current one of its table.
    rerender(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} selected={{ row: 's1', column: 't2' }} />)
    expect(screen.getByText('−2', { selector: 'span' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByText('4', { selector: 'span' })).not.toHaveAttribute('aria-current')
  })

  it('says what a cell means in a hint, which the keyboard reaches on a cell that does nothing too', async () => {
    const user = userEvent.setup()
    const hint = (row: string, column: string) => (row === 's1' && column === 't1' ? 'Up on 5 of its 7 days.' : undefined)
    const { rerender } = render(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} cellHint={hint} onCellPress={() => {}} />)
    await user.tab()
    expect(screen.getByRole('button', { name: /^4: Stop 1%, Target 2%/ })).toHaveFocus()
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveTextContent('Up on 5 of its 7 days.')

    rerender(<Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} cellHint={hint} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    // One stop for the one cell that has something to say.
    const stops = document.querySelectorAll('table [tabindex="0"]')
    expect(stops).toHaveLength(1)
    expect(stops[0]).toHaveTextContent('4')
  })

  it('draws a heading as the page gives it, its label still what its cells are named by', () => {
    const rows = [{ id: 's1', label: 'Stop 1%', header: <a href="/stops/1">A · Stop 1%</a> }, STOPS[1]]
    render(<Matrix aria-label="Result" rows={rows} columns={TARGETS} value={result} onCellPress={() => {}} />)
    expect(screen.getByRole('rowheader', { name: 'A · Stop 1%' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'A · Stop 1%' })).toHaveAttribute('href', '/stops/1')
    expect(screen.getByRole('button', { name: '4: Stop 1%, Target 2%' })).toBeInTheDocument()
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

  describe('another cell chosen', () => {
    const asked = fakeAnimations(null)

    it('takes the bar, the best one the ring, each sent there; several set apart, none is', () => {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 80, 40))
      const drawn = (selected: { row: string; column: string }, marked: MatrixMark | MatrixMark[]) => (
        <Matrix aria-label="Result" rows={STOPS} columns={TARGETS} value={result} onCellPress={() => {}} selected={selected} marked={marked} />
      )
      const best = (row: string, column: string) => ({ row, column, label: 'Best' })
      const { rerender } = render(drawn({ row: 's1', column: 't1' }, best('s1', 't2')))
      expect(asked).toHaveLength(0)
      rerender(drawn({ row: 's2', column: 't2' }, best('s2', 't1')))
      const classes = asked.map(({ box }) => box.className)
      expect(classes).toHaveLength(2)
      expect(classes[0]).toContain('linear-gradient')
      expect(classes[1]).toContain('ring-2')
      expect(screen.getByRole('button', { name: /Stop 2%, Target 4%/ })).toContainElement(asked[0].box)
      rerender(drawn({ row: 's2', column: 't2' }, [best('s1', 't1'), best('s1', 't3')]))
      expect(asked).toHaveLength(2)
      vi.restoreAllMocks()
    })
  })
})
