import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow } from './Table.js'
import type { TableProps } from './Table.js'
import { Dialog } from './ui/settle-modal.js'

function Orders({ cell = 'Atelier Brun', ...props }: { cell?: ReactNode; 'aria-label'?: string; 'aria-labelledby'?: string }) {
  return (
    <Table className="min-w-[40rem]" {...props}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Order</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>2026-0042</TableCell>
          <TableCell>{cell}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

// jsdom lays nothing out: the table's frame shows 400 px of a table as wide as the test says.
let tableWidth = 640
beforeEach(() => {
  tableWidth = 640
  const frame = (element: Element) => element.classList.contains('overflow-x-auto')
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    return frame(this) ? 400 : 0
  })
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    return frame(this) ? tableWidth : 0
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('a table wider than its frame', () => {
  it('has its frame for a stop of the keyboard, a region named as the table is, which holds it', async () => {
    const user = userEvent.setup()
    render(<Orders aria-label="Latest orders" />)

    const frame = screen.getByRole('region', { name: 'Latest orders' })
    expect(frame).toHaveAttribute('tabindex', '0')
    expect(frame).toHaveClass('relative', 'overflow-x-auto')
    expect(frame.firstElementChild).toBe(screen.getByRole('table', { name: 'Latest orders' }))
    await user.tab()
    expect(frame).toHaveFocus()
  })

  it('is named by what names the table, or "Table" where nothing does', () => {
    render(
      <>
        <h2 id="open-orders">Open orders</h2>
        <Orders aria-labelledby="open-orders" />
        <Orders />
      </>,
    )

    expect(screen.getByRole('region', { name: 'Open orders' })).toHaveAttribute('aria-labelledby', 'open-orders')
    expect(screen.getByRole('region', { name: 'Table' })).toHaveAttribute('tabindex', '0')
  })

  it('is reached through the controls of its cells, where it has some: its frame no stop of its own', () => {
    render(<Orders aria-label="Latest orders" cell={<a href="/customers/brun">Atelier Brun</a>} />)

    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Latest orders' }).parentElement).not.toHaveAttribute('tabindex')
  })
})

describe('a table that fits its frame', () => {
  it('leaves its frame out of the tab order, no region', async () => {
    tableWidth = 400
    const user = userEvent.setup()
    render(<Orders aria-label="Latest orders" />)

    const frame = screen.getByRole('table', { name: 'Latest orders' }).parentElement!
    expect(frame).not.toHaveAttribute('tabindex')
    expect(frame).not.toHaveAttribute('role')
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    await user.tab()
    expect(document.body).toHaveFocus()
  })
})

// The classes each part takes, density by density, as an application's hand-written tables wrote them: the doctor
// tells such a table by them and rewrites it as a Table that draws the same (src/doctor). They live in recipes.ts;
// what they are is held here, written out.
describe('the classes of a density', () => {
  const drawn = (density?: 'regular' | 'compact' | 'dense' | 'tight') => {
    const { container, unmount } = render(
      <Table density={density} aria-label="Figures">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Day</TableHeaderCell>
            <TableHeaderCell numeric>Trades</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell>Monday</TableHeaderCell>
            <TableCell>Open</TableCell>
            <TableCell numeric>12</TableCell>
          </TableRow>
        </TableBody>
        <TableFoot>
          <TableRow>
            <TableHeaderCell>All</TableHeaderCell>
            <TableCell>Open</TableCell>
            <TableCell numeric>12</TableCell>
          </TableRow>
        </TableFoot>
      </Table>,
    )
    const classOf = (selector: string) => container.querySelector(selector)?.getAttribute('class') ?? ''
    const found = {
      frame: classOf('div'),
      table: classOf('table'),
      head: classOf('thead'),
      headRow: classOf('thead tr'),
      headerCell: classOf('thead th:first-child'),
      headerCellNumeric: classOf('thead th:last-child'),
      body: classOf('tbody'),
      row: classOf('tbody tr'),
      rowHeader: classOf('tbody th'),
      cell: classOf('tbody td:nth-child(2)'),
      cellNumeric: classOf('tbody td:last-child'),
      foot: classOf('tfoot'),
      footRow: classOf('tfoot tr'),
      footCell: classOf('tfoot td:last-child'),
    }
    unmount()
    return found
  }

  it('regular, the default: body-size text under a small head, rows apart by a line', () => {
    expect(drawn()).toEqual({
      frame: 'relative min-w-0 overflow-x-auto',
      table: 'w-full text-left text-sm',
      head: 'text-muted-foreground text-xs',
      headRow: '',
      headerCell: 'py-2 pr-4 font-medium last:pr-0',
      headerCellNumeric: 'py-2 pr-4 font-medium last:pr-0 text-right',
      body: 'divide-y divide-border/40',
      row: '',
      rowHeader: 'py-2 pr-4 font-medium last:pr-0',
      cell: 'py-2.5 pr-4 last:pr-0',
      cellNumeric: 'py-2.5 pr-4 last:pr-0 text-right tabular-nums',
      foot: 'border-t border-border font-medium',
      footRow: '',
      footCell: 'py-2.5 pr-4 last:pr-0 text-right tabular-nums',
    })
    expect(drawn('regular')).toEqual(drawn())
  })

  it('compact: the same in small text', () => {
    expect(drawn('compact')).toEqual({ ...drawn(), table: 'w-full text-left text-xs', head: 'text-muted-foreground' })
  })

  it('dense: narrow cells, a line above each row, figures of one width', () => {
    expect(drawn('dense')).toEqual({
      frame: 'relative min-w-0 overflow-x-auto',
      table: 'w-full whitespace-nowrap text-sm',
      head: '',
      headRow: 'text-xs text-muted-foreground',
      headerCell: 'p-2 font-medium text-left',
      headerCellNumeric: 'p-2 font-medium text-right',
      body: 'tabular-nums',
      row: 'border-t border-border/40',
      rowHeader: 'p-2 font-medium text-left',
      cell: 'p-2',
      cellNumeric: 'p-2 text-right',
      foot: 'border-t border-border font-medium tabular-nums',
      footRow: '',
      footCell: 'p-2 text-right',
    })
  })

  it('tight: the sizes of regular in rows half as tall, a line above each', () => {
    expect(drawn('tight')).toEqual({
      frame: 'relative min-w-0 overflow-x-auto',
      table: 'w-full text-left text-sm',
      head: 'text-muted-foreground text-xs',
      headRow: '',
      headerCell: 'py-1 pr-4 font-medium last:pr-0',
      headerCellNumeric: 'py-1 pr-4 font-medium last:pr-0 text-right',
      body: '',
      row: 'border-t border-border/40',
      rowHeader: 'py-1 pr-4 font-medium last:pr-0',
      cell: 'py-1 pr-4 last:pr-0',
      cellNumeric: 'py-1 pr-4 last:pr-0 text-right tabular-nums',
      foot: 'border-t border-border font-medium',
      footRow: '',
      footCell: 'py-1 pr-4 last:pr-0 text-right tabular-nums',
    })
  })
})

describe('a table\'s foot', () => {
  it('is a <tfoot> whose first cell names its row, as a row\'s own heading does', () => {
    render(
      <Table aria-label="Figures">
        <TableBody>
          <TableRow>
            <TableHeaderCell>Monday</TableHeaderCell>
            <TableCell numeric>12</TableCell>
          </TableRow>
        </TableBody>
        <TableFoot>
          <TableRow>
            <TableHeaderCell>All</TableHeaderCell>
            <TableCell numeric>12</TableCell>
          </TableRow>
        </TableFoot>
      </Table>,
    )
    const total = screen.getByRole('rowheader', { name: 'All' })
    expect(total.closest('tfoot')).not.toBeNull()
    expect(total).toHaveAttribute('scope', 'row')
    expect(screen.getByRole('row', { name: 'All 12' })).toBeInTheDocument()
  })
})

describe('a table in a frame of capped height', () => {
  const capped = (maxHeight?: number | string) =>
    render(
      <Table maxHeight={maxHeight} aria-label="Gaps">
        <TableHead>
          <TableRow>
            <TableHeaderCell>From</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell>Monday</TableHeaderCell>
            <TableCell>09:00</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

  it('scrolls its rows in it, under headings that stay: no taller than it is told, a number of pixels or a length', () => {
    const { unmount } = capped(256)
    const frame = screen.getByRole('table').parentElement
    expect(frame?.style.maxHeight).toBe('256px')
    expect(frame).toHaveClass('overflow-y-auto', 'overflow-x-auto')
    const heading = screen.getByRole('columnheader', { name: 'From' })
    expect(heading).toHaveClass('sticky', 'top-0', 'bg-background')
    // A row's own heading scrolls with its row.
    expect(screen.getByRole('rowheader', { name: 'Monday' })).not.toHaveClass('sticky')
    unmount()
    capped('16rem')
    expect(screen.getByRole('table').parentElement?.style.maxHeight).toBe('16rem')
  })

  it('is as tall as its rows without one, its headings where they are', () => {
    capped()
    const frame = screen.getByRole('table').parentElement
    expect(frame?.style.maxHeight).toBe('')
    expect(frame).not.toHaveClass('overflow-y-auto')
    expect(screen.getByRole('columnheader', { name: 'From' })).not.toHaveClass('sticky')
  })

  it('is a stop of the keyboard while its rows are taller than it, as a table wider than its frame is', async () => {
    // No wider than its frame: what makes it a stop is its height alone.
    tableWidth = 300
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(900)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(256)
    capped(256)
    const frame = screen.getByRole('table').parentElement
    await waitFor(() => expect(frame).toHaveAttribute('tabindex', '0'))
    expect(screen.getByRole('region', { name: 'Gaps' })).toBe(frame)
  })
})

describe('a table whose rows come and go by themselves', () => {
  const body = (ids: string, live = true) => (
    <Table aria-label="Orders">
      <TableBody live={live}>
        {[...ids].map((id) => (
          <TableRow key={id}>
            <TableCell>{id}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
  const marked = () => screen.getAllByRole('row').filter((row) => row.hasAttribute('data-arrived')).map((row) => row.textContent)

  it('marks the one that comes, and lets the one that goes fade first', async () => {
    const { rerender } = render(body('abc'))
    rerender(body('nabc'))
    expect(marked()).toEqual(['n'])
    rerender(body('nac'))
    expect(screen.getByRole('row', { name: 'b' })).toHaveAttribute('data-leaving')
    await waitFor(() => expect(screen.queryByRole('row', { name: 'b' })).not.toBeInTheDocument())
  })

  it('does neither where it is not said live: its rows as any table’s', () => {
    const { container, rerender } = render(body('abc', false))
    rerender(body('nac', false))
    expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual(['n', 'a', 'c'])
    expect(container.querySelector('[data-live], [data-arrived], [data-leaving]')).toBeNull()
  })

  it('tells its frame where its marks go: past the rows whose text begins at their edge, and whether it scrolls down', () => {
    const frame = (props: TableProps) => {
      const { container, unmount } = render(<Table aria-label="Orders" {...props} />)
      const said = container.querySelector('[data-table-frame]')?.getAttribute('data-table-frame')
      unmount()
      return said
    }
    expect(frame({})).toBe('flush')
    expect(frame({ density: 'tight', maxHeight: 200 })).toBe('flush capped')
    expect(frame({ density: 'dense' })).toBe('')
  })

  it('does not keep the dialog it is in from closing', async () => {
    const user = userEvent.setup()
    function Held() {
      const [open, setOpen] = useState(true)
      const [ids, setIds] = useState('abc')
      return (
        <Dialog open={open} onOpenChange={setOpen} title="Orders">
          {body(ids)}
          <button type="button" onClick={() => setIds('nac')}>
            Poll
          </button>
        </Dialog>
      )
    }
    render(<Held />)
    await user.click(screen.getByRole('button', { name: 'Poll' }))
    expect(marked()).toEqual(['n'])
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
