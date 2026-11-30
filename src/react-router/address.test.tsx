import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'

import { AdvancedDataTable } from '../components/ui/advanced-data-table.js'
import type { ColumnDef } from '../components/ui/advanced-data-table.js'
import { param } from '../lib/address.js'
import { rangeParams } from '../lib/dateRange.js'
import { useAddress, useAddressParam, useAddressRange, useAddressTable } from './address.js'
import { RouterRoot } from './RouterRoot.js'

function Address() {
  const location = useLocation()
  return <output aria-label="address">{location.pathname + location.search + location.hash}</output>
}

const address = () => screen.getByLabelText('address').textContent

/** A page of the application, under RouterRoot as an application's are. */
function at(page: React.ReactNode, entry: string, root = true) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: root ? <RouterRoot /> : undefined,
        children: [{ path: 'runs', element: <>{page}<Address /></> }, { path: 'other', element: <Address /> }],
      },
    ],
    { initialEntries: ['/other', entry], initialIndex: 1 },
  )
  render(<RouterProvider router={router} />)
  return router
}

const STATUS = param.oneOf(['open', 'closed', 'all'], 'open')
const PAGE = param.number(1, { min: 1 })

describe('a value kept in the address (useAddressParam)', () => {
  it('is read from it, set into it with the other names kept, and its default not written', async () => {
    const user = userEvent.setup()
    function Runs() {
      const [status, setStatus, hrefOf] = useAddressParam('status', STATUS)
      return (
        <>
          <p>Showing {status}</p>
          <a href={hrefOf('all')}>All</a>
          <button type="button" onClick={() => setStatus('closed')}>Closed</button>
          <button type="button" onClick={() => setStatus('open')}>Open</button>
        </>
      )
    }
    at(<Runs />, '/runs?find=5098#trades')

    expect(screen.getByText('Showing open')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('href', '/runs?find=5098&status=all')
    await user.click(screen.getByRole('button', { name: 'Closed' }))
    expect(screen.getByText('Showing closed')).toBeInTheDocument()
    // The other names kept, and the part of the page it showed.
    expect(address()).toBe('/runs?find=5098&status=closed#trades')
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(address()).toBe('/runs?find=5098#trades')
  })

  it('keeps both of two changes made in the same moment, by two hooks under RouterRoot', async () => {
    const user = userEvent.setup()
    function Runs() {
      const [, setStatus] = useAddressParam('status', STATUS)
      const [, setPage] = useAddressParam('page', PAGE)
      return (
        <button type="button" onClick={() => { setStatus('closed'); setPage(3) }}>
          Closed, third page
        </button>
      )
    }
    at(<Runs />, '/runs')

    await user.click(screen.getByRole('button'))
    expect(address()).toBe('/runs?status=closed&page=3')
  })

  it('keeps both of two changes of one hook, outside RouterRoot too', async () => {
    const user = userEvent.setup()
    function Runs() {
      const [, update] = useAddress()
      return (
        <button type="button" onClick={() => { update({ status: 'closed' }); update({ page: '3' }) }}>
          Both
        </button>
      )
    }
    at(<Runs />, '/runs', false)

    await user.click(screen.getByRole('button'))
    expect(address()).toBe('/runs?status=closed&page=3')
  })

  it("takes the address's place in the history, unless told to push", async () => {
    const user = userEvent.setup()
    function Runs() {
      const [, setStatus] = useAddressParam('status', STATUS)
      return (
        <>
          <button type="button" onClick={() => setStatus('closed')}>In place</button>
          <button type="button" onClick={() => setStatus('all', { history: 'push' })}>Pushed</button>
        </>
      )
    }
    const router = at(<Runs />, '/runs')

    await user.click(screen.getByRole('button', { name: 'In place' }))
    await user.click(screen.getByRole('button', { name: 'Pushed' }))
    expect(address()).toBe('/runs?status=all')
    await act(() => router.navigate(-1))
    expect(address()).toBe('/runs?status=closed')
    await act(() => router.navigate(-1))
    expect(address()).toBe('/other')
  })
})

describe('a range of days kept in the address (useAddressRange)', () => {
  it('keeps the last days as such, and a range of its own as its days', async () => {
    const user = userEvent.setup()
    const today = () => new Date(2026, 10, 30)
    function Runs() {
      const [range, setRange] = useAddressRange('period', { default: 30, today })
      const days = rangeParams(range)
      return (
        <>
          <p>From {days.from ?? 'the start'} to {days.to ?? 'now'}</p>
          <button type="button" onClick={() => setRange({ from: new Date(2026, 8, 2), to: new Date(2026, 10, 30) })}>90 days</button>
          <button type="button" onClick={() => setRange({ from: new Date(2026, 9, 1), to: new Date(2026, 9, 31) })}>October</button>
        </>
      )
    }
    at(<Runs />, '/runs')

    expect(screen.getByText('From 2026-11-01 to 2026-11-30')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '90 days' }))
    expect(address()).toBe('/runs?period=90')
    await user.click(screen.getByRole('button', { name: 'October' }))
    expect(address()).toBe('/runs?period=2026-10-01..2026-10-31')
    expect(screen.getByText('From 2026-10-01 to 2026-10-31')).toBeInTheDocument()
  })
})

interface Run {
  id: string
  name: string
  state: string
}

const RUNS: Run[] = Array.from({ length: 45 }, (_, index) => ({ id: `r${index + 1}`, name: `Run ${index + 1}`, state: index % 3 === 0 ? 'failed' : 'done' }))
const COLUMNS: ColumnDef<Run>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'state', header: 'State', accessorKey: 'state', filterable: true, filterOptions: [{ value: 'done', label: 'Done' }, { value: 'failed', label: 'Failed' }] },
]

describe("a data table kept in the address (useAddressTable)", () => {
  function Runs({ asked }: { asked: string[] }) {
    const table = useAddressTable({ filters: ['state'], pageSize: 10, pause: 50 })
    asked.push(JSON.stringify({ search: table.asked.search, page: table.asked.page }))
    return <AdvancedDataTable<Run> data={RUNS} columns={COLUMNS} getRowId={(row) => row.id} selectable={false} defaultPageSize={10} state={table.state} onStateChange={table.onStateChange} />
  }

  it('opens on the page the address says, and writes the next one there', async () => {
    const user = userEvent.setup()
    at(<Runs asked={[]} />, '/runs?page=2')

    expect(screen.getByText('Run 11')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(address()).toBe('/runs?page=3')
    expect(screen.getByText('Run 21')).toBeInTheDocument()
  })

  it('goes back to the first page on another search or sort, and asks for a search once the typing pauses', async () => {
    const user = userEvent.setup()
    const asked: string[] = []
    at(<Runs asked={asked} />, '/runs?page=3')

    await user.click(screen.getByRole('button', { name: /^Name/ }))
    expect(address()).toBe('/runs?sort=name&order=asc')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(address()).toBe('/runs?sort=name&order=asc&page=2')

    asked.length = 0
    await user.type(screen.getByRole('textbox', { name: /Search/ }), 'Run 4')
    expect(address()).toBe('/runs?q=Run+4&sort=name&order=asc')
    // What the page fetches by: the search held back while it was typed, then asked once.
    await waitFor(() => expect(asked.at(-1)).toBe(JSON.stringify({ search: 'Run 4', page: 1 })))
    const searches = [...new Set(asked.map((each) => JSON.parse(each).search))]
    expect(searches).toEqual(['', 'Run 4'])
  })
})
