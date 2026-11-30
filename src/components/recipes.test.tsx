import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Search, Trash2 } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { Field } from './Field.js'
import { IconButton } from './IconButton.js'
import { KpiGrid } from './KpiTile.js'
import { EmptyText, ErrorText } from './messages.js'
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from './Table.js'
import { TextLink } from './TextLink.js'

// These components are the classes the original pages wrote by hand, again and again
// (docs/provenance.md): a change of one of them here is a change of the design, made on purpose.

describe('a field', () => {
  it('is its control under its label, small and semibold in the primary text, which names it', () => {
    render(
      <Field label="Seed" error="A whole number">
        <input defaultValue="x" />
      </Field>,
    )

    // Named by its label alone: the error describes it, out of the label, and marks it invalid.
    const input = screen.getByRole('textbox', { name: 'Seed' })
    expect(input.closest('label')).toHaveClass('flex', 'flex-col', 'gap-1')
    expect(screen.getByText('Seed')).toHaveClass('text-xs', 'font-semibold', 'text-foreground')
    expect(screen.getByText('A whole number')).toHaveClass('text-xs', 'text-negative')
    expect(input).toHaveAccessibleDescription('A whole number')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('marks a control beside its label invalid too, its error read out with it', () => {
    render(
      <Field label="Asset" htmlFor="asset3" error="Choose one">
        <button type="button" id="asset3" role="combobox" aria-expanded="false" aria-controls="none" />
      </Field>,
    )

    const control = screen.getByRole('combobox', { name: 'Asset' })
    expect(control).toHaveAccessibleDescription('Choose one')
    expect(control).toHaveAttribute('aria-invalid', 'true')
  })

  it('puts its label beside a control that must not be inside one, naming it by its id', () => {
    render(
      <Field label="Asset" htmlFor="asset">
        <button type="button" id="asset" role="combobox" aria-expanded="false" aria-controls="none" />
      </Field>,
    )

    expect(screen.getByRole('combobox', { name: 'Asset' })).toBeInTheDocument()
    expect(screen.getByText('Asset').tagName).toBe('LABEL')
  })

  it('says what its value is for under the control, which it describes; the label alone names it', () => {
    render(
      <Field label="Space" description="The Kibana space the rules go to" error="Lower case only">
        <input defaultValue="X" aria-describedby="own" />
      </Field>,
    )

    const input = screen.getByRole('textbox', { name: 'Space' })
    expect(input).toHaveAccessibleDescription('The Kibana space the rules go to Lower case only')
    // The control's own description comes first.
    expect(input.getAttribute('aria-describedby')?.split(' ')[0]).toBe('own')
    expect(screen.getByText('The Kibana space the rules go to')).toHaveClass('text-xs', 'text-muted-foreground')
    expect(screen.getByText('Lower case only')).toHaveClass('text-xs', 'text-negative')
  })

  it('describes a control beside its label the same way', () => {
    render(
      <Field label="Asset" htmlFor="asset2" description="Picked from the list">
        <button type="button" id="asset2" role="combobox" aria-expanded="false" aria-controls="none" />
      </Field>,
    )

    expect(screen.getByRole('combobox', { name: 'Asset' })).toHaveAccessibleDescription('Picked from the list')
  })
})

describe('an icon button', () => {
  it('is named by its words, and square and quiet as the top bar\'s', () => {
    render(<IconButton label="Search" icon={<Search />} />)

    expect(screen.getByRole('button', { name: 'Search' })).toHaveClass(
      'grid', 'size-9', 'rounded-lg', 'text-muted-foreground', 'hover:bg-surface-hover', 'hover:text-foreground', 'focus-ring',
    )
  })

  it('says what it does on hover, focus and a tap when given a hint', () => {
    render(<IconButton label="Search" icon={<Search />} hint="Search every page (⌘K)" />)

    expect(screen.getByRole('button', { name: 'Search' })).toHaveAccessibleDescription('Search every page (⌘K)')
  })

  it('says why it is disabled through a wrapper the keyboard reaches', async () => {
    const user = userEvent.setup()
    render(<IconButton label="Delete" icon={<Trash2 />} hint="Only its author deletes it" disabled />)

    await user.tab()
    const wrapper = screen.getByRole('button', { name: 'Delete' }).parentElement as HTMLElement
    expect(wrapper).toHaveFocus()
    expect(wrapper).toHaveAccessibleDescription('Only its author deletes it')
  })
})

describe('a table of records', () => {
  it('is body-size text under a small, quiet head, its rows apart by a line, its figures right and of one width', () => {
    render(
      <Table className="min-w-[40rem]" aria-label="Orders">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Customer</TableHeaderCell>
            <TableHeaderCell numeric>Amount</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Acme</TableCell>
            <TableCell numeric>120.00</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

    const table = screen.getByRole('table', { name: 'Orders' })
    expect(table.parentElement).toHaveClass('overflow-x-auto')
    expect(table).toHaveClass('w-full', 'text-left', 'text-sm', 'min-w-[40rem]')
    expect(table.querySelector('thead')).toHaveClass('text-xs', 'text-muted-foreground')
    expect(table.querySelector('tbody')).toHaveClass('divide-y', 'divide-border/40')
    expect(screen.getByRole('columnheader', { name: 'Customer' })).toHaveClass('py-2', 'pr-4', 'font-medium')
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveClass('text-right')
    expect(screen.getByRole('cell', { name: 'Acme' })).toHaveClass('py-2.5', 'pr-4')
    expect(screen.getByRole('cell', { name: '120.00' })).toHaveClass('text-right', 'tabular-nums')
  })
})

describe('a compact table', () => {
  it('is small text throughout, for a screen of data that asks for it', () => {
    render(
      <Table density="compact" aria-label="Orders">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Customer</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Acme</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

    const table = screen.getByRole('table', { name: 'Orders' })
    expect(table).toHaveClass('w-full', 'text-left', 'text-xs')
    expect(table.querySelector('thead')).toHaveClass('text-muted-foreground')
    expect(table.querySelector('thead')).not.toHaveClass('text-xs')
    expect(screen.getByRole('cell', { name: 'Acme' })).toHaveClass('py-2.5', 'pr-4')
  })
})

describe('a dense table', () => {
  it('is body-size text in narrow cells, its rows each under a line, a row named by its first cell', () => {
    render(
      <Table density="dense" aria-label="Figures">
        <TableHead>
          <TableRow>
            <TableHeaderCell>After</TableHeaderCell>
            <TableHeaderCell numeric>Signals</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell>5 min</TableHeaderCell>
            <TableCell numeric>42</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

    expect(screen.getByRole('table', { name: 'Figures' })).toHaveClass('w-full', 'whitespace-nowrap', 'text-sm')
    expect(screen.getByRole('columnheader', { name: 'After' }).parentElement).toHaveClass('text-xs', 'text-muted-foreground')
    expect(screen.getByRole('columnheader', { name: 'After' })).toHaveClass('p-2', 'text-left', 'font-medium')
    expect(screen.getByRole('rowheader', { name: '5 min' })).toHaveAttribute('scope', 'row')
    expect(screen.getByRole('rowheader', { name: '5 min' }).parentElement).toHaveClass('border-t', 'border-border/40')
    expect(screen.getByRole('cell', { name: '42' })).toHaveClass('p-2', 'text-right')
  })
})

describe('the short texts and the grid of tiles', () => {
  it('say nothing to show quietly, centred, and what went wrong at once', () => {
    render(
      <>
        <EmptyText>No order yet.</EmptyText>
        <ErrorText>Could not send the invoice.</ErrorText>
        <KpiGrid>tiles</KpiGrid>
      </>,
    )

    expect(screen.getByText('No order yet.')).toHaveClass('py-6', 'text-center', 'text-sm', 'text-muted-foreground')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not send the invoice.')
    expect(screen.getByRole('alert')).toHaveClass('text-sm', 'text-negative')
    expect(screen.getByText('tiles')).toHaveClass('grid', 'grid-cols-2', 'gap-3', 'sm:gap-4', 'xl:grid-cols-4')
  })

  it("say an action's error as it is, the first of several that is there, and nothing while there is none", () => {
    const { rerender } = render(<ErrorText error={[null, undefined]} />)
    expect(screen.queryByRole('alert')).toBeNull()

    rerender(<ErrorText error={[null, new Error('The run could not be stopped'), new Error('Not this one')]} />)
    expect(screen.getByRole('alert')).toHaveTextContent('The run could not be stopped')
    expect(screen.getByRole('alert')).toHaveClass('text-sm', 'text-negative')

    rerender(<ErrorText error={new Error('HTTP 500')}>The run could not be stopped.</ErrorText>)
    expect(screen.getByRole('alert')).toHaveTextContent('The run could not be stopped.')
  })

  it('say what went wrong on a line of its own inside a paragraph, or inline in its sentence', () => {
    const nested = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <>
        <p>
          It tests the change against the rule as it runs.
          <ErrorText error={new Error('The agent is busy')} />
        </p>
        <p>
          Not sent: <ErrorText error={new Error('the quota is spent')} className="inline" />
        </p>
      </>,
    )

    const [own, inline] = screen.getAllByRole('alert')
    expect(own).toHaveTextContent('The agent is busy')
    expect(own).toHaveClass('block', 'text-sm', 'text-negative')
    expect(inline).toHaveClass('inline')
    expect(inline).not.toHaveClass('block')
    // React says nothing of an element that cannot be in a paragraph.
    expect(nested).not.toHaveBeenCalled()
    nested.mockRestore()
  })

  it('lay the tiles in the columns asked from a wide screen, two on a phone', () => {
    render(
      <>
        <KpiGrid columns={3}>three</KpiGrid>
        <KpiGrid columns={5}>five</KpiGrid>
      </>,
    )
    expect(screen.getByText('three')).toHaveClass('grid-cols-2', 'lg:grid-cols-3')
    expect(screen.getByText('five')).toHaveClass('grid-cols-2', 'lg:grid-cols-3', 'xl:grid-cols-5')
  })
})

describe('a link made of words', () => {
  it('is underlined in text, underlined under the pointer in a list, quiet as a panel\'s way further', () => {
    render(
      <>
        <TextLink href="/terms">the terms</TextLink>
        <TextLink href="/orders/42" variant="hover">
          Order 42
        </TextLink>
        <TextLink href="/orders" variant="quiet">
          View all
        </TextLink>
      </>,
    )

    expect(screen.getByRole('link', { name: 'the terms' })).toHaveClass('underline', 'underline-offset-2')
    expect(screen.getByRole('link', { name: 'the terms' })).toHaveAttribute('href', '/terms')
    expect(screen.getByRole('link', { name: 'Order 42' })).toHaveClass('underline-offset-2', 'hover:underline')
    expect(screen.getByRole('link', { name: 'View all' })).toHaveClass('text-xs', 'text-muted-foreground', 'hover:text-foreground')
  })
})
