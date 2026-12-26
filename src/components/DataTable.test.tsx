import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { AdvancedDataTable, DataTable, useDataTable } from './ui/advanced-data-table.js'
import type { ColumnDef } from './ui/advanced-data-table.js'
import { Dialog } from './ui/settle-modal.js'

interface Row {
  id: string
  name: string
  kind: string
  group: string
}

const ROWS: Row[] = Array.from({ length: 12 }, (_, index) => ({
  id: `r${index + 1}`,
  name: `Row ${index + 1}`,
  kind: index % 2 === 0 ? 'even' : 'odd',
  // Rows 1 to 6, 7 to 9, 10 to 12.
  group: index < 6 ? 'a' : index < 9 ? 'b' : 'c',
}))
const COLUMNS: ColumnDef<Row>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name' },
  { id: 'kind', header: 'Kind', accessorKey: 'kind', filterable: true, filterOptions: [{ label: 'Even', value: 'even' }, { label: 'Odd', value: 'odd' }] },
]
// A list of twelve names (searchable), an on/off pair, a list of three.
const FILTERED: ColumnDef<Row>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', filterable: true, filterOptions: ROWS.map((row) => ({ label: row.name, value: row.name })) },
  COLUMNS[1],
  { id: 'group', header: 'Group', accessorKey: 'group', filterable: true, filterOptions: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }, { label: 'C', value: 'c' }] },
]
const shown = () =>
  within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent)
    .filter((text) => text?.startsWith('Row'))

describe('the data table, as the pages use it', () => {
  it('lets the page hold its selection, leaves out the rows that cannot be chosen, and selects all that a search leaves', async () => {
    const user = userEvent.setup()
    const changes: string[][] = []
    function Held() {
      const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
      return (
        <AdvancedDataTable<Row>
          data={ROWS}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          defaultPageSize={5}
          rowLabel={(row) => row.name}
          isRowSelectable={(row) => row.id !== 'r1'}
          selectedRowIds={selected}
          onSelectionChange={(ids) => {
            changes.push([...ids])
            setSelected(ids)
          }}
          selectionBasket={{ noun: ['row', 'rows'], actions: [{ id: 'act', label: 'Act' }] }}
        />
      )
    }
    render(<Held />)

    // Row 1 cannot be chosen: no box, and the header's box leaves it out.
    expect(screen.queryByRole('checkbox', { name: 'Select Row 1' })).not.toBeInTheDocument()
    // One row of the page chosen: the header's box says it is partly checked.
    await user.click(screen.getByRole('checkbox', { name: 'Select Row 2' }))
    const header = screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement
    expect(header.indeterminate).toBe(true)
    await user.click(header)
    expect(changes.at(-1)).toEqual(['r2', 'r3', 'r4', 'r5'])
    expect(header.indeterminate).toBe(false)
    expect(header).toBeChecked()
    const basket = within(await screen.findByRole('toolbar', { name: 'Bulk actions toolbar' }))
    expect(basket.getByText('rows selected')).toBeInTheDocument()
    // Said once: the table's own counter is not shown beside the basket.
    expect(screen.queryByText('4 selected')).not.toBeInTheDocument()
    await user.click(basket.getByRole('button', { name: 'Clear the selection' }))
    expect(changes.at(-1)).toEqual([])
    await waitFor(() => expect(screen.queryByRole('toolbar', { name: 'Bulk actions toolbar' })).not.toBeInTheDocument())

    // "All" is every row the search leaves that can be chosen, on every page: Row 10, 11 and 12.
    await user.type(screen.getByPlaceholderText('Search…'), 'Row 1')
    await user.click(screen.getByRole('checkbox', { name: 'Select Row 10' }))
    const searched = within(await screen.findByRole('toolbar', { name: 'Bulk actions toolbar' }))
    await user.click(searched.getByRole('button', { name: 'All (3)' }))
    expect(new Set(changes.at(-1))).toEqual(new Set(['r10', 'r11', 'r12']))
    expect(searched.getByRole('button', { name: 'Select none' })).toBeInTheDocument()
  })

  it('shows what a search finds from its first page, wherever the reader was', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} selectable={false} defaultPageSize={5} />)

    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shown()[0]).toMatch(/^Row 6/)

    await user.type(screen.getByPlaceholderText('Search…'), 'Row 1')

    // Row 1, 10, 11, 12: from the first of them.
    expect(shown()[0]).toMatch(/^Row 1(?!\d)/)
  })

  it('shows the page size it is given as chosen, even one its list of sizes does not offer', () => {
    render(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} selectable={false} defaultPageSize={25} />)
    const sizes = screen.getByRole('combobox', { name: 'Rows per page' })
    expect(sizes).toHaveValue('25')
    expect(within(sizes).getAllByRole('option').map((option) => option.textContent)).toEqual(['5', '10', '20', '25', '50'])
  })

  it('opens on the filters it is given', () => {
    render(
      <AdvancedDataTable<Row>
        data={ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectable={false}
        initialFilters={{ kind: ['odd'] }}
        defaultPageSize={20}
      />,
    )

    expect(shown()).toHaveLength(6)
    expect(shown().every((text) => text?.endsWith('odd'))).toBe(true)
  })

  it('opens a row on a click only where it is asked to, and names each row’s button when told how', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <AdvancedDataTable<Row>
        data={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectable={false}
        renderSubComponent={(row) => <p>Inside {row.name}</p>}
      />,
    )

    // As before: the arrow opens a row, a click on the row does not, and the arrow is named in general.
    await user.click(screen.getByText('Row 1'))
    expect(screen.queryByText('Inside Row 1')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Expand row details' })).toHaveLength(2)
    unmount()

    render(
      <AdvancedDataTable<Row>
        data={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectable={false}
        expandOnRowClick
        rowLabel={(row) => row.name}
        renderSubComponent={(row) => <p>Inside {row.name}</p>}
      />,
    )

    await user.click(screen.getByText('Row 1'))
    expect(screen.getByText('Inside Row 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close Row 1' })).toHaveAttribute('aria-expanded', 'true')
    // Several open at once, unless told otherwise.
    await user.click(screen.getByRole('button', { name: 'Open Row 2' }))
    expect(screen.getByText('Inside Row 1')).toBeInTheDocument()
    expect(screen.getByText('Inside Row 2')).toBeInTheDocument()
  })

  it('folds a row as it closes, its place kept until it has: in the table and in the cards', async () => {
    const user = userEvent.setup()
    const table = (layout: 'table' | 'cards') => (
      <AdvancedDataTable<Row>
        key={layout}
        data={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectable={false}
        defaultViewMode={layout}
        rowLabel={(row) => row.name}
        renderSubComponent={(row) => <p>Inside {row.name}</p>}
      />
    )
    const { rerender } = render(table('table'))
    for (const layout of ['table', 'cards'] as const) {
      rerender(table(layout))
      await user.click(screen.getByRole('button', { name: 'Open Row 1' }))
      const details = screen.getByText('Inside Row 1').closest('[data-row-details]') as HTMLElement
      // Nothing of its own keeps it open: its padding is within what folds.
      expect(details.className, layout).toBe('overflow-hidden')
      // Open: closed before a frame of it was drawn, it would have nothing to fold.
      await waitFor(() => expect(details, layout).toHaveStyle({ opacity: '1' }))

      await user.click(screen.getByRole('button', { name: 'Close Row 1' }))
      expect(screen.getByRole('button', { name: 'Open Row 1' }), layout).toHaveAttribute('aria-expanded', 'false')
      // Still there, on its way out, then gone.
      expect(screen.getByText('Inside Row 1'), layout).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByText('Inside Row 1'), layout).not.toBeInTheDocument())
      if (layout === 'table') expect(screen.getAllByRole('row')).toHaveLength(3)
    }
  })

  it('keeps an opened row to the width its frame shows, in view while the table scrolls sideways', async () => {
    const user = userEvent.setup()
    // jsdom lays nothing out: the table's frame says it shows 420 px, whatever its table's width.
    const clientWidth = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')!
    Object.defineProperty(Element.prototype, 'clientWidth', {
      configurable: true,
      get() {
        return (this as HTMLElement).classList.contains('overflow-x-auto') ? 420 : 0
      },
    })
    try {
      render(
        <AdvancedDataTable<Row>
          data={ROWS.slice(0, 1)}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          selectable={false}
          renderSubComponent={(row) => <p>Inside {row.name}</p>}
        />,
      )
      await user.click(screen.getByRole('button', { name: 'Expand row details' }))
      const details = screen.getByText('Inside Row 1').closest('[data-row-details]') as HTMLElement
      expect(details.style.width).toBe('420px')
      expect(details.style.position).toBe('sticky')
      expect(details.style.left).toBe('0px')
    } finally {
      Object.defineProperty(Element.prototype, 'clientWidth', clientWidth)
    }
  })

  it('chooses a row by its box without opening it, and hides a column from the column list', async () => {
    const user = userEvent.setup()
    render(
      <AdvancedDataTable<Row>
        data={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        expandOnRowClick
        rowLabel={(row) => row.name}
        renderSubComponent={(row) => <p>Inside {row.name}</p>}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Select Row 1' }))
    expect(screen.getByRole('checkbox', { name: 'Select Row 1' })).toBeChecked()
    expect(screen.queryByText('Inside Row 1')).not.toBeInTheDocument()

    // A click on a column's name in the list, as on its box.
    await user.click(screen.getByRole('button', { name: 'Columns shown' }))
    const kind = screen.getByRole('checkbox', { name: 'Kind' })
    expect(kind).toBeChecked()
    await user.click(within(kind.closest('label')!).getByText('Kind'))
    expect(screen.getByRole('checkbox', { name: 'Kind' })).not.toBeChecked()
    expect(screen.queryByRole('columnheader', { name: 'Kind' })).not.toBeInTheDocument()
  })
})

describe('the filters, as one group of buttons', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  function renderFiltered() {
    render(<AdvancedDataTable<Row> data={ROWS} columns={FILTERED} getRowId={(row) => row.id} selectable={false} defaultPageSize={20} />)
  }
  const names = () => shown().map((text) => text?.match(/^Row \d+/)?.[0])

  it('draws two options as an on/off pair, pressed one at a time', async () => {
    const user = userEvent.setup()
    renderFiltered()
    const odd = screen.getByRole('button', { name: 'Kind: Odd' })
    const even = screen.getByRole('button', { name: 'Kind: Even' })
    expect(screen.getByRole('group', { name: 'Filters' })).toContainElement(odd)

    await user.click(odd)
    expect(odd).toHaveAttribute('aria-pressed', 'true')
    expect(names()).toEqual(['Row 2', 'Row 4', 'Row 6', 'Row 8', 'Row 10', 'Row 12'])

    await user.click(even)
    expect(even).toHaveAttribute('aria-pressed', 'true')
    expect(odd).toHaveAttribute('aria-pressed', 'false')
    expect(names()).toHaveLength(6)

    // Pressed again, let go: every row.
    await user.click(even)
    expect(even).toHaveAttribute('aria-pressed', 'false')
    expect(names()).toHaveLength(12)
  })

  it('opens a list of options, each with the rows it would leave under the other filters, and filters by those ticked', async () => {
    const user = userEvent.setup()
    renderFiltered()
    await user.click(screen.getByRole('button', { name: 'Kind: Odd' }))

    const button = screen.getByRole('button', { name: 'Group, 3 options' })
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    const list = screen.getByRole('group', { name: 'Filter by Group' })
    // The odd rows: 2, 4 and 6 in A, 8 in B, 10 and 12 in C. The focus goes in.
    expect(within(list).getByRole('checkbox', { name: 'A, 3 rows' })).toHaveFocus()
    expect(within(list).getByRole('checkbox', { name: 'B, 1 row' })).toBeInTheDocument()

    await user.click(within(list).getByRole('checkbox', { name: 'C, 2 rows' }))
    expect(names()).toEqual(['Row 10', 'Row 12'])
    expect(screen.getByRole('button', { name: 'Group, 1 of 3 chosen' })).toBeInTheDocument()

    // Escape: the list closes, the focus back on its button.
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Filter by Group' })).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Group, 1 of 3 chosen' })).toHaveFocus()
    expect(names()).toEqual(['Row 10', 'Row 12'])
  })

  it('gives the focus back to the button when a Tab leaves the list, and clears a column from it', async () => {
    const user = userEvent.setup()
    renderFiltered()
    await user.click(screen.getByRole('button', { name: 'Group, 3 options' }))
    const list = screen.getByRole('group', { name: 'Filter by Group' })
    await user.click(within(list).getByRole('checkbox', { name: 'B, 3 rows' }))
    expect(names()).toEqual(['Row 7', 'Row 8', 'Row 9'])

    await user.click(within(list).getByRole('button', { name: 'Clear' }))
    expect(names()).toHaveLength(12)
    expect(within(list).getByRole('checkbox', { name: 'A, 6 rows' })).toHaveFocus()

    await user.tab({ shift: true })
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Filter by Group' })).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Group, 3 options' })).toHaveFocus()
  })

  it('searches a long list, every word typed in an option', async () => {
    const user = userEvent.setup()
    renderFiltered()
    await user.click(screen.getByRole('button', { name: 'Name, 12 options' }))
    const search = screen.getByRole('searchbox', { name: 'Search the options of Name' })
    expect(search).toHaveFocus()

    await user.type(search, 'row 1')
    const list = screen.getByRole('group', { name: 'Filter by Name' })
    expect(within(list).getAllByRole('checkbox')).toHaveLength(4)

    await user.clear(search)
    await user.type(search, 'row nine')
    expect(within(list).queryAllByRole('checkbox')).toHaveLength(0)
    expect(within(list).getByText('No option matches.')).toBeInTheDocument()
  })

  it('follows its button when the page scrolls or the window changes size, as a phone\'s keyboard makes them, the focus left where it is', async () => {
    const user = userEvent.setup()
    renderFiltered()
    const button = screen.getByRole('button', { name: 'Name, 12 options' })
    await user.click(button)
    const list = screen.getByRole('group', { name: 'Filter by Name' })
    const search = within(list).getByRole('searchbox', { name: 'Search the options of Name' })
    expect(search).toHaveFocus()
    await user.type(search, 'row')

    // The page scrolled the button 300px down: the list follows it, as high as the room under its button (jsdom's
    // window is 768px high, 8px kept from its edge).
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ top: 300, bottom: 332, left: 40, right: 140, width: 100, height: 32, x: 40, y: 300, toJSON: () => ({}) })
    fireEvent.scroll(window)
    expect(list).toHaveStyle({ position: 'fixed', top: '338px', left: '40px', maxHeight: `${768 - 332 - 8 - 6}px` })

    // The keyboard shortened the window to 500px: the list fits what is left under its button.
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(500)
    fireEvent(window, new Event('resize'))
    expect(list).toHaveStyle({ top: '338px', maxHeight: `${500 - 332 - 8 - 6}px` })

    expect(screen.getByRole('group', { name: 'Filter by Name' })).toBe(list)
    expect(search).toHaveFocus()
    expect(search).toHaveValue('row')
  })

  it('keeps the side it opened on as its search shrinks it: above its button, not under it once it would fit there', async () => {
    const user = userEvent.setup()
    renderFiltered()
    const button = screen.getByRole('button', { name: 'Name, 12 options' })
    // jsdom lays nothing out: the button near the window's foot (768px high), the list as tall as it says.
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ top: 700, bottom: 732, left: 40, right: 140, width: 100, height: 32, x: 40, y: 700, toJSON: () => ({}) })
    let tall = 300
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
      return this.getAttribute('role') === 'group' && this.id.endsWith('-list') ? tall : 0
    })
    await user.click(button)
    const list = screen.getByRole('group', { name: 'Filter by Name' })
    // 28px under the button, 692px above: above it, its foot 6px from the button.
    expect(list).toHaveStyle({ top: `${700 - 6 - 300}px` })

    // Searched down to one option, 20px: it would fit under the button, and stays above it.
    await user.type(within(list).getByRole('searchbox', { name: 'Search the options of Name' }), 'row 12')
    tall = 20
    fireEvent.scroll(window)
    expect(list).toHaveStyle({ top: `${700 - 6 - 20}px` })
  })

  it('keeps its keys in a dialog: Tab goes through its options, Escape closes it and not the dialog', async () => {
    const user = userEvent.setup()
    render(
      <Dialog open onClose={() => {}} title="Orders">
        <AdvancedDataTable<Row> data={ROWS} columns={FILTERED} getRowId={(row) => row.id} selectable={false} />
      </Dialog>,
    )
    const button = screen.getByRole('button', { name: 'Group, 3 options' })
    await user.click(button)
    const list = screen.getByRole('group', { name: 'Filter by Group' })
    expect(within(list).getByRole('checkbox', { name: 'A, 6 rows' })).toHaveFocus()

    // The dialog's keeping of the focus leaves its Tab to it: the next option, not the dialog's first control.
    await user.tab()
    expect(within(list).getByRole('checkbox', { name: 'B, 3 rows' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(within(list).getByRole('checkbox', { name: 'A, 6 rows' })).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Filter by Group' })).not.toBeInTheDocument())
    expect(button).toHaveFocus()
    expect(screen.getByRole('dialog', { name: 'Orders' })).toBeInTheDocument()
  })

  it('opened by a finger, takes the focus on its first option, not its search: a phone\'s keyboard opens when the search is tapped', async () => {
    const user = userEvent.setup()
    renderFiltered()
    await user.pointer({ keys: '[TouchA]', target: screen.getByRole('button', { name: 'Name, 12 options' }) })
    const list = screen.getByRole('group', { name: 'Filter by Name' })
    expect(within(list).getByRole('checkbox', { name: 'Row 1, 1 row' })).toHaveFocus()

    const search = within(list).getByRole('searchbox', { name: 'Search the options of Name' })
    await user.pointer({ keys: '[TouchA]', target: search })
    expect(search).toHaveFocus()
  })
})

describe('the table state a page holds, arrays and sorting (0.9.0)', () => {
  interface Tagged {
    id: string
    name: string
    tags: string[]
  }
  const TAGGED: Tagged[] = [
    { id: 't1', name: 'Row A', tags: ['windows', 'identity'] },
    { id: 't2', name: 'Row B', tags: ['linux'] },
    { id: 't3', name: 'Row C', tags: ['windows'] },
  ]
  const TAG_COLUMNS: ColumnDef<Tagged>[] = [
    { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
    {
      id: 'tags',
      header: 'Tags',
      accessorKey: 'tags',
      filterable: true,
      filterDisplay: 'list',
      filterOptions: ['identity', 'linux', 'windows'].map((tag) => ({ label: tag, value: tag })),
    },
  ]

  it('filters a column of arrays by any of their values, and counts the rows each option leaves', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable<Tagged> data={TAGGED} columns={TAG_COLUMNS} getRowId={(row) => row.id} selectable={false} />)
    await user.click(screen.getByRole('button', { name: /Tags/ }))
    const windows = await screen.findByRole('checkbox', { name: /windows/ })
    expect(windows.closest('label') ?? windows.parentElement).toHaveTextContent('2')
    await user.click(windows)
    expect(shown()).toEqual([expect.stringMatching(/^Row A/), expect.stringMatching(/^Row C/)])
  })

  it('says how a sortable column sorts', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable<Tagged> data={TAGGED} columns={TAG_COLUMNS} getRowId={(row) => row.id} selectable={false} />)
    const header = screen.getByRole('columnheader', { name: /Name/ })
    expect(header).toHaveAttribute('aria-sort', 'none')
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(screen.getByRole('columnheader', { name: /Tags/ })).not.toHaveAttribute('aria-sort')
  })

  it('shows the search, filters, sort and page the page holds, and tells it of each change', async () => {
    const user = userEvent.setup()
    const changes: unknown[] = []
    function Held() {
      const [state, setState] = useState({ search: '', filters: { kind: ['odd'] }, sort: { column: 'name', direction: 'desc' as const }, page: 1 })
      return (
        <AdvancedDataTable<Row>
          data={ROWS}
          columns={[{ ...COLUMNS[0], sortable: true }, COLUMNS[1]]}
          getRowId={(row) => row.id}
          selectable={false}
          defaultPageSize={20}
          state={state}
          onStateChange={(next) => {
            changes.push(next)
            setState(next as typeof state)
          }}
        />
      )
    }
    render(<Held />)
    // Odd rows (2, 4, …, 12), the name sorted down: "Row 8" before "Row 6", "Row 12" last.
    expect(shown()[0]).toMatch(/^Row 8/)
    expect(shown()).toHaveLength(6)
    await user.type(screen.getByPlaceholderText('Search…'), '1')
    expect(changes.at(-1)).toEqual({ search: '1', filters: { kind: ['odd'] }, sort: { column: 'name', direction: 'desc' }, page: 1 })
    expect(shown()).toEqual([expect.stringMatching(/^Row 12/), expect.stringMatching(/^Row 10/)])
  })
})

describe("the data table's search", () => {
  it('is named, not by its placeholder alone, and so is its ×: a target of 24 px that empties it and gives it the focus back', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} selectable={false} searchPlaceholder="Find a row" />)
    const search = screen.getByRole('textbox', { name: 'Search the table' })
    expect(search).toHaveAttribute('placeholder', 'Find a row')
    expect(screen.queryByRole('button', { name: 'Clear the search' })).not.toBeInTheDocument()

    await user.type(search, 'Row 1')
    const clear = screen.getByRole('button', { name: 'Clear the search' })
    // 24 px square (WCAG 2.5.8), its icon the 12 px it was.
    expect(clear).toHaveClass('size-6', '[&>svg]:size-3')
    expect(clear).not.toHaveClass('[&>svg]:size-3.5')
    await user.click(clear)
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Clear the search' })).not.toBeInTheDocument()
  })

  it('says their names in the language given', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} selectable={false} />
      </IoitiProvider>,
    )
    const search = screen.getByRole('textbox', { name: 'Rechercher dans le tableau' })
    expect(search).toHaveAttribute('placeholder', 'Rechercher…')
    await user.type(search, 'Row')
    expect(screen.getByRole('button', { name: 'Effacer la recherche' })).toBeInTheDocument()
  })
})

describe("the data table's list of columns", () => {
  it('opens in the page’s body, out of the frame that cut it, and closes on Escape, the focus back on its button', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable title="Rows" data={ROWS} columns={COLUMNS} />)

    const button = screen.getByRole('button', { name: 'Columns shown' })
    await user.click(button)
    const list = await screen.findByRole('dialog', { name: 'Columns shown' })
    expect(list.parentElement).toBe(document.body)
    await waitFor(() => expect(within(list).getAllByRole('checkbox')[0]).toHaveFocus())

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Columns shown' })).not.toBeInTheDocument())
    expect(button).toHaveFocus()
  })

  it('fades in, and out as it closes, the focus back on its button at once', async () => {
    const user = userEvent.setup()
    render(<AdvancedDataTable title="Rows" data={ROWS} columns={COLUMNS} />)
    const button = screen.getByRole('button', { name: 'Columns shown' })
    await user.click(button)
    const list = await screen.findByRole('dialog', { name: 'Columns shown' })
    expect(Number(list.style.opacity)).toBeLessThan(1)
    await waitFor(() => expect(list.style.opacity).toBe('1'))
    await waitFor(() => expect(within(list).getAllByRole('checkbox')[0]).toHaveFocus())

    await user.keyboard('{Escape}')
    expect(button).toHaveFocus()
    expect(list).toBeInTheDocument()
    await waitFor(() => expect(Number(list.style.opacity)).toBeLessThan(1))
    await waitFor(() => expect(list).not.toBeInTheDocument())
  })
})

/** What a part drawn in the table reads of its loading. */
function Loading() {
  const { loading } = useDataTable()
  return <p>{`loading ${String(loading)}`}</p>
}

describe('a data table loading its records', () => {
  it('tells the parts drawn in it, through its context', () => {
    render(
      <DataTable data={[]} columns={COLUMNS} loading>
        <Loading />
      </DataTable>,
    )
    expect(screen.getByText('loading true')).toBeInTheDocument()
  })
})

describe('a data table that holds only some of the rows there are', () => {
  it('says how many it holds of how many, in the page\'s own words too, and asks for more', async () => {
    const user = userEvent.setup()
    const more = vi.fn()
    const { rerender } = render(
      <AdvancedDataTable<Row>
        data={ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        total={5431}
        totalNote="Narrow the period to see older ones."
        onLoadMore={more}
      />,
    )
    // It pages over what it holds, as before; under its rows, what it holds of what there is.
    expect(screen.getByText('1–10', { exact: false }).closest('div')).toHaveTextContent('Showing 1–10 of 12 records')
    expect(screen.getByText(/12 of 5,431 are loaded\./)).toHaveTextContent('12 of 5,431 are loaded. Narrow the period to see older ones.')
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(more).toHaveBeenCalledOnce()

    rerender(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} total={5431} onLoadMore={more} loadingMore />)
    const pending = screen.getByRole('button', { name: 'Loading more…' })
    expect(pending).toBeDisabled()
    expect(pending).toHaveAttribute('aria-busy', 'true')
  })

  it('says nothing of it where it holds them all, or while they load', () => {
    const { rerender } = render(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} total={12} onLoadMore={() => {}} />)
    expect(screen.queryByText(/are loaded/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
    rerender(<AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} total={5431} loading />)
    expect(screen.queryByText(/are loaded/)).not.toBeInTheDocument()
  })

  it('says it in French, its figures as French writes them', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <AdvancedDataTable<Row> data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} total={5431} onLoadMore={() => {}} />
      </IoitiProvider>,
    )
    // A narrow no-break space between its thousands, as French writes them.
    expect(screen.getByText(/sont chargés/).textContent).toBe('12 sur 5 431 sont chargés.')
    expect(screen.getByRole('button', { name: 'Charger la suite' })).toBeInTheDocument()
  })
})

describe('the size of a page, among what the reader chose', () => {
  it('is told to the page with its first page in one change, and shown as the page holds it', async () => {
    const user = userEvent.setup()
    const changes: unknown[] = []
    function Held() {
      const [state, setState] = useState<{ search: string; filters: Record<string, string[]>; sort: null; page: number; pageSize?: number }>({ search: '', filters: {}, sort: null, page: 2 })
      return (
        <AdvancedDataTable<Row>
          data={ROWS}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          selectable={false}
          defaultPageSize={5}
          state={state}
          onStateChange={(next) => {
            changes.push(next)
            setState(next as typeof state)
          }}
        />
      )
    }
    render(<Held />)
    expect(shown()).toHaveLength(5)
    expect(shown()[0]).toMatch(/^Row 6/)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '10')
    expect(changes).toEqual([{ search: '', filters: {}, sort: null, page: 1, pageSize: 10 }])
    expect(shown()).toHaveLength(10)
    expect(shown()[0]).toMatch(/^Row 1/)
  })

  it('brings a page past the last back to the last, and tells the page', async () => {
    const changes: { page: number }[] = []
    function Held({ rows }: { rows: Row[] }) {
      const [state, setState] = useState({ search: '', filters: {}, sort: null, page: 3 })
      return (
        <AdvancedDataTable<Row>
          data={rows}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          selectable={false}
          defaultPageSize={5}
          state={state}
          onStateChange={(next) => {
            changes.push(next)
            setState(next as typeof state)
          }}
        />
      )
    }
    const { rerender } = render(<Held rows={ROWS} />)
    // Twelve rows, five a page: the third page holds two.
    expect(shown()).toHaveLength(2)
    expect(changes).toEqual([])
    // Seven are left: two pages. The third is no page any more.
    rerender(<Held rows={ROWS.slice(0, 7)} />)
    await waitFor(() => expect(shown()).toHaveLength(2))
    expect(shown()[0]).toMatch(/^Row 6/)
    expect(changes).toEqual([expect.objectContaining({ page: 2 })])
  })
})

/** A server made up: thirty rows it searches, filters by kind, sorts by name and pages, as an API would. */
const ALL: Row[] = Array.from({ length: 30 }, (_, index) => ({
  id: `s${index + 1}`,
  name: `Row ${String(index + 1).padStart(2, '0')}`,
  kind: index % 2 === 0 ? 'even' : 'odd',
  group: 'a',
}))
interface Asked {
  search: string
  filters: Record<string, string[]>
  sort: { column: string; direction: 'asc' | 'desc' } | null
  page: number
  pageSize?: number
}
function serve(asked: Asked, size = 5) {
  const kinds = asked.filters.kind ?? []
  const found = ALL.filter((row) => row.name.toLowerCase().includes(asked.search.toLowerCase()))
  const left = found.filter((row) => kinds.length === 0 || kinds.includes(row.kind))
  // Newest first unless asked otherwise: an order the table would not make itself.
  const sorted = asked.sort ? [...left].sort((a, b) => (asked.sort?.direction === 'asc' ? 1 : -1) * a.name.localeCompare(b.name)) : [...left].reverse()
  const per = asked.pageSize ?? size
  return {
    rows: sorted.slice((asked.page - 1) * per, asked.page * per),
    total: left.length,
    counts: { kind: { even: found.filter((row) => row.kind === 'even').length, odd: found.filter((row) => row.kind === 'odd').length } },
  }
}
const SERVED: ColumnDef<Row>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'kind', header: 'Kind', accessorKey: 'kind', filterable: true, filterDisplay: 'list', filterOptions: [{ label: 'Even', value: 'even' }, { label: 'Odd', value: 'odd' }] },
]

describe('a data table whose pages the server gives', () => {
  const asked: Asked[] = []
  afterEach(() => {
    asked.length = 0
  })
  function Served({ counts = true, first = { search: '', filters: {}, sort: null, page: 1 } as Asked }: { counts?: boolean; first?: Asked }) {
    const [state, setState] = useState<Asked>(first)
    const answer = serve(state)
    return (
      <AdvancedDataTable<Row>
        paging="server"
        data={answer.rows}
        total={answer.total}
        filterCounts={counts ? answer.counts : undefined}
        columns={SERVED}
        getRowId={(row) => row.id}
        selectable={false}
        defaultPageSize={5}
        state={state}
        onStateChange={(next) => {
          asked.push(next)
          setState(next)
        }}
      />
    )
  }
  const count = () => screen.getByText('Rows per page:').closest('div')?.parentElement?.parentElement?.firstElementChild?.textContent

  it('shows the page as the server gave it, and counts its pages from the server\'s total', () => {
    render(<Served />)
    // The server's order (newest first), which sorting or slicing here would have undone.
    expect(shown()).toEqual(['Row 30', 'Row 29', 'Row 28', 'Row 27', 'Row 26'].map((name) => expect.stringContaining(name)))
    expect(count()).toBe('Showing 1–5 of 30 records')
    expect(screen.getByText('1/6')).toBeInTheDocument()
    expect(asked).toEqual([])
  })

  it('asks for another page, a sort, a search and a size, each in one change, and shows what comes back', async () => {
    const user = userEvent.setup()
    render(<Served />)
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(asked.at(-1)).toEqual({ search: '', filters: {}, sort: null, page: 2 })
    expect(shown()[0]).toContain('Row 25')
    expect(count()).toBe('Showing 6–10 of 30 records')

    await user.click(within(screen.getByRole('columnheader', { name: /Name/ })).getByRole('button'))
    expect(asked.at(-1)).toEqual({ search: '', filters: {}, sort: { column: 'name', direction: 'asc' }, page: 2 })
    expect(shown()[0]).toContain('Row 06')

    await user.type(screen.getByPlaceholderText('Search…'), '2')
    // Rows 02, 12 and 20 to 29: twelve of them, shown from their first page.
    expect(asked.at(-1)).toEqual({ search: '2', filters: {}, sort: { column: 'name', direction: 'asc' }, page: 1 })
    expect(count()).toBe('Showing 1–5 of 12 records')
    expect(shown()[0]).toContain('Row 02')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '10')
    expect(asked.at(-1)).toEqual({ search: '2', filters: {}, sort: { column: 'name', direction: 'asc' }, page: 1, pageSize: 10 })
    expect(shown()).toHaveLength(10)
    expect(screen.getByText('1/2')).toBeInTheDocument()
  })

  it('says the rows each option would leave as the server counts them, and none where it gives no count', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Served />)
    await user.click(screen.getByRole('button', { name: /Kind/ }))
    const list = await screen.findByRole('group', { name: 'Filter by Kind' })
    expect(within(list).getByText('Even').closest('label')).toHaveTextContent('Even15, 15 rows')
    await user.click(within(list).getByRole('checkbox', { name: /Odd/ }))
    expect(asked.at(-1)).toEqual({ search: '', filters: { kind: ['odd'] }, sort: null, page: 1 })
    expect(count()).toBe('Showing 1–5 of 15 records')
    unmount()

    render(<Served counts={false} />)
    await user.click(screen.getByRole('button', { name: /Kind/ }))
    const bare = await screen.findByRole('group', { name: 'Filter by Kind' })
    expect(within(bare).getByText('Even').closest('label')).toHaveTextContent(/^Even$/)
    // An option is not said to leave nothing, where nothing is known of it.
    expect(within(bare).getByText('Even').closest('label')).not.toHaveClass('text-muted-foreground')
  })

  it('says nothing matches where the server finds none under a search, and the page\'s own words where there is none at all', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Served />)
    await user.type(screen.getByPlaceholderText('Search…'), 'zz')
    expect(await screen.findByText('No matching records found')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(asked.at(-1)).toEqual({ search: '', filters: {}, sort: null, page: 1 })
    expect(shown()).toHaveLength(5)
    unmount()

    render(<AdvancedDataTable<Row> paging="server" data={[]} total={0} columns={SERVED} state={{ search: '', filters: {}, sort: null, page: 1 }} onStateChange={() => {}} emptyTitle="No order yet" />)
    expect(screen.getByText('No order yet')).toBeInTheDocument()
  })

  it('asks for the last page where the one it shows is past it', async () => {
    render(<Served first={{ search: '', filters: { kind: ['odd'] }, sort: null, page: 5 }} />)
    // Fifteen odd rows, five a page: three pages. The fifth is asked back to the third.
    await waitFor(() => expect(asked.at(-1)).toEqual({ search: '', filters: { kind: ['odd'] }, sort: null, page: 3 }))
    await waitFor(() => expect(shown()).toHaveLength(5))
    expect(screen.getByText('3/3')).toBeInTheDocument()
  })

  it('keeps its rows, dimmed and said busy, while others come; shows rows to come while it has none', () => {
    const page = serve({ search: '', filters: {}, sort: null, page: 1 })
    const held = { search: '', filters: {}, sort: null, page: 1 }
    const { rerender } = render(
      <AdvancedDataTable<Row> paging="server" data={page.rows} total={page.total} columns={SERVED} getRowId={(row) => row.id} selectable={false} defaultPageSize={5} state={held} onStateChange={() => {}} refreshing />,
    )
    const frame = screen.getByRole('table').parentElement
    expect(shown()).toHaveLength(5)
    expect(frame).toHaveAttribute('aria-busy', 'true')
    expect(frame).toHaveClass('opacity-60')
    // Its count stays what it was: the rows are there.
    expect(count()).toBe('Showing 1–5 of 30 records')

    rerender(
      <AdvancedDataTable<Row> paging="server" data={page.rows} total={page.total} columns={SERVED} getRowId={(row) => row.id} selectable={false} defaultPageSize={5} state={held} onStateChange={() => {}} />,
    )
    expect(screen.getByRole('table').parentElement).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('table').parentElement).not.toHaveClass('opacity-60')

    rerender(<AdvancedDataTable<Row> paging="server" data={[]} total={0} columns={SERVED} state={held} onStateChange={() => {}} loading />)
    expect(screen.getByRole('status', { name: 'Loading the records' })).toBeInTheDocument()
  })

  it('tells its developer once, where it is given no total to count its pages by', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<AdvancedDataTable<Row> paging="server" data={ALL.slice(0, 5)} columns={SERVED} getRowId={(row) => row.id} />)
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0]?.[0]).toMatch(/^ioiti-ui: a data table whose pages the server gives \(paging="server"\) has no total/)
    warn.mockRestore()
  })
})

describe('a live data table', () => {
  const live = (data: Row[], props: Partial<Parameters<typeof AdvancedDataTable<Row>>[0]> = {}) => (
    <AdvancedDataTable<Row> live data={data} columns={[{ ...COLUMNS[0], sortable: true }, COLUMNS[1]]} getRowId={(row) => row.id} rowLabel={(row) => row.name} selectable={false} defaultPageSize={5} {...props} />
  )
  const NEW: Row = { id: 'n', name: 'Row new', kind: 'even', group: 'a' }
  const marked = () => [...document.querySelectorAll('[data-arrived]')].map((row) => row.textContent)
  const leaving = () => [...document.querySelectorAll('[data-leaving]')].map((row) => row.textContent)

  it('marks a row the page brings, in the table and in the cards', () => {
    const { rerender, unmount } = render(live(ROWS))
    expect(marked()).toEqual([])
    rerender(live([NEW, ...ROWS]))
    expect(marked()).toEqual(['Row neweven'])
    // The fifth went to the next page, at once.
    expect(shown().at(-1)).toBe('Row 4odd')
    expect(leaving()).toEqual([])
    unmount()

    const { rerender: again } = render(live(ROWS, { defaultViewMode: 'cards' }))
    again(live([NEW, ...ROWS], { defaultViewMode: 'cards' }))
    expect(marked()).toEqual([expect.stringContaining('Row new')])
  })

  it('makes what the reader does at once: a sort, a page, a search are no news', async () => {
    const user = userEvent.setup()
    render(live(ROWS))
    const first = shown()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shown()).not.toEqual(first)
    await user.click(screen.getByRole('button', { name: 'Previous page' }))
    await user.click(within(screen.getByRole('columnheader', { name: 'Name' })).getByRole('button'))
    expect(shown()).not.toEqual(first)
    await user.type(screen.getByPlaceholderText('Search…'), 'Row 1')
    expect(shown()).toHaveLength(4)
    expect(marked()).toEqual([])
    expect(leaving()).toEqual([])
  })

  it('lets a row that goes fade with what it holds open; the next page’s takes the room, and is no news', async () => {
    const user = userEvent.setup()
    const opened = { renderSubComponent: (row: Row) => <p>What {row.name} holds</p> }
    const { rerender } = render(live(ROWS, opened))
    for (const name of ['Row 1', 'Row 2']) await user.click(screen.getByRole('button', { name: `Open ${name}` }))

    rerender(live(ROWS.filter((row) => row.id !== 'r2'), opened))
    expect(leaving()).toEqual(['Row 2odd', 'What Row 2 holds'])
    expect(shown()).toHaveLength(5)
    await waitFor(() => expect(leaving()).toEqual([]))
    expect(shown()).toEqual(['Row 1even', 'Row 3even', 'Row 4odd', 'Row 5even', 'Row 6odd'])
    expect(marked()).toEqual([])
    // The one beside it is open still.
    expect(screen.getByText('What Row 1 holds')).toBeInTheDocument()
  })

  it('makes the server’s answer to a choice at once, and marks what it brings of itself', () => {
    const page = (number: number, rows: Row[], refreshing = false) =>
      live(rows, { paging: 'server', total: 12, state: { search: '', filters: {}, sort: null, page: number }, onStateChange: () => {}, refreshing })
    const { rerender } = render(page(1, ROWS.slice(0, 5)))
    rerender(page(2, ROWS.slice(0, 5), true))
    rerender(page(2, ROWS.slice(3, 8)))
    expect(marked()).toEqual([])
    expect(leaving()).toEqual([])

    rerender(page(2, [NEW, ...ROWS.slice(3, 7)]))
    expect(marked()).toEqual(['Row neweven'])
  })

  it('marks none of the rows its reader asked more of', () => {
    const more = { total: 12, onLoadMore: () => {}, defaultPageSize: 20 }
    const { rerender } = render(live(ROWS.slice(0, 7), more))
    rerender(live(ROWS.slice(0, 7), { ...more, loadingMore: true }))
    rerender(live(ROWS, more))
    expect(shown()).toHaveLength(12)
    expect(marked()).toEqual([])
  })

  it('tells its developer once, where its rows have no id to be known by', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(live(ROWS, { getRowId: undefined }))
    expect(warn).not.toHaveBeenCalled()
    rerender(<DataTable live data={[{ name: 'one' }]} columns={[{ id: 'name', header: 'Name', accessorKey: 'name' }]} />)
    expect(warn.mock.calls).toEqual([[expect.stringMatching(/^ioiti-ui: a live list has rows it knows by their place alone/)]])
    warn.mockRestore()
  })
})
