import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { ItemList } from './ItemList.js'
import { Table, TableBody, TableCell, TableRow } from './Table.js'
import { ToastProvider } from './ToastProvider.js'
import { DataTable } from './ui/advanced-data-table.js'
import { useRemoval } from './useRemoval.js'
import type { Removal } from './useRemoval.js'

interface Alert {
  id: string
}
const ALERTS: Alert[] = ['Stock', 'Orders', 'Returns'].map((id) => ({ id }))

type Drawn = (removal: Removal<Alert>, rows: Alert[]) => React.ReactNode

const table: Drawn = (removal, rows) => (
  <Table aria-label="Alerts">
    <TableBody removal={removal}>
      {rows.map((row) => (
        <TableRow key={row.id}>
          <TableCell>{row.id}</TableCell>
          <TableCell>
            <button onClick={() => removal.remove(row)}>Remove {row.id}</button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)

/** A page whose rows are its own: one removed for good is gone from them. */
function Alerts({ onRemove, duration = 60_000, draw = table }: { onRemove?: (id: string) => unknown; duration?: number; draw?: Drawn }) {
  const [rows, setRows] = useState(ALERTS)
  const removal = useRemoval<Alert>({
    title: ({ id }) => `${id} removed`,
    duration,
    onRemove: async ({ id }) => {
      await onRemove?.(id)
      setRows((now) => now.filter((row) => row.id !== id))
    },
  })
  return (
    <>
      <button onClick={() => setRows((now) => [...now].reverse())}>Reverse</button>
      {draw(removal, removal.kept(rows))}
    </>
  )
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const names = () => [...document.querySelectorAll('tbody tr:not([data-leaving]) td:first-child')].map((cell) => cell.textContent)

describe('useRemoval', () => {
  it('takes the row off at once, its room closing after, and gives the focus to the next one', async () => {
    const onRemove = vi.fn()
    render(<ToastProvider><Alerts onRemove={onRemove} /></ToastProvider>)
    await press('Remove Orders')
    expect(names()).toEqual(['Stock', 'Returns'])
    const going = document.querySelector<HTMLElement>('[data-leaving]')!
    expect(going).toHaveTextContent('Orders')
    expect(going).toHaveAttribute('inert')
    expect(screen.getByRole('button', { name: 'Remove Returns' })).toHaveFocus()
    await waitFor(() => expect(document.querySelector('[data-leaving]')).toBeNull())
    expect(await screen.findByText('Orders removed')).toBeInTheDocument()
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('brings it back to its place, marked, once undone, and removes nothing', async () => {
    const onRemove = vi.fn()
    render(<ToastProvider><Alerts onRemove={onRemove} /></ToastProvider>)
    await press('Remove Orders')
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    expect(names()).toEqual(['Stock', 'Orders', 'Returns'])
    expect([...document.querySelectorAll('[data-landed]')].map((row) => row.textContent)).toEqual(['OrdersRemove Orders'])
    // Its toast says so, then closes: still nothing is removed.
    await waitFor(() => expect(screen.queryByText('Restored successfully')).not.toBeInTheDocument(), { timeout: 3000 })
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('removes for good once its time is up, its toast is closed, or another is removed', async () => {
    const onRemove = vi.fn()
    const { unmount } = render(<ToastProvider><Alerts onRemove={onRemove} /></ToastProvider>)
    await press('Remove Orders')
    await press('Remove Stock')
    expect(onRemove.mock.calls).toEqual([['Orders']])
    await screen.findByText('Stock removed')
    await userEvent.click(screen.getAllByRole('button', { name: 'Close notification' }).at(-1)!)
    expect(onRemove.mock.calls).toEqual([['Orders'], ['Stock']])
    expect(names()).toEqual(['Returns'])
    unmount()

    onRemove.mockClear()
    render(<ToastProvider><Alerts onRemove={onRemove} duration={80} /></ToastProvider>)
    await press('Remove Returns')
    await waitFor(() => expect(onRemove.mock.calls).toEqual([['Returns']]))
  })

  it('is done once, after its page was left', async () => {
    const onRemove = vi.fn()
    const { rerender } = render(<ToastProvider><Alerts onRemove={onRemove} duration={300} /></ToastProvider>)
    await press('Remove Orders')
    rerender(<ToastProvider><p>Another page</p></ToastProvider>)
    expect(await screen.findByText('Orders removed')).toBeInTheDocument()
    await waitFor(() => expect(onRemove).toHaveBeenCalledExactlyOnceWith('Orders'))
  })

  it('brings back what could not be removed', async () => {
    render(<ToastProvider><Alerts duration={50} onRemove={() => Promise.reject(new Error('no'))} /></ToastProvider>)
    await press('Remove Orders')
    expect(names()).toEqual(['Stock', 'Returns'])
    await waitFor(() => expect(names()).toEqual(['Stock', 'Orders', 'Returns']))
    expect(document.querySelector('[data-landed]')).toHaveTextContent('Orders')
  })

  it('shows again an item added again under the same key', async () => {
    let add = (_: Alert) => {}
    function Tags() {
      const [rows, setRows] = useState(ALERTS)
      add = (row) => setRows((now) => [...now, row])
      const removal = useRemoval<Alert>({ title: 'Removed', duration: 50, onRemove: ({ id }) => setRows((now) => now.filter((row) => row.id !== id)) })
      return table(removal, removal.kept(rows))
    }
    render(<ToastProvider><Tags /></ToastProvider>)
    await press('Remove Orders')
    await act(() => new Promise((resolve) => setTimeout(resolve, 250)))
    act(() => add({ id: 'Orders' }))
    expect(names()).toEqual(['Stock', 'Returns', 'Orders'])
  })

  it('moves a table for nothing else: another order is there at once', async () => {
    render(<ToastProvider><Alerts /></ToastProvider>)
    await press('Reverse')
    expect(names()).toEqual(['Returns', 'Orders', 'Stock'])
    expect(document.querySelector('[data-leaving], [data-arrived], [data-landed]')).toBeNull()
  })

  it('is taken by a DataTable, whose next page fills the room', async () => {
    const draw: Drawn = (removal, rows) => (
      <>
        <button onClick={() => removal.remove(ALERTS[0])}>Remove the first</button>
        <DataTable data={rows} removal={removal} defaultPageSize={2} defaultViewMode="table" columns={[{ id: 'id', header: 'Name', accessorKey: 'id' }]} />
      </>
    )
    render(<ToastProvider><Alerts draw={draw} /></ToastProvider>)
    const rows = () => [...document.querySelectorAll('tbody tr')].map((row) => `${row.textContent}${row.hasAttribute('data-leaving') ? ' leaving' : ''}${row.hasAttribute('data-landed') ? ' back' : ''}`)
    expect(rows()).toEqual(['Stock', 'Orders'])
    await press('Remove the first')
    expect(rows()).toEqual(['Stock leaving', 'Orders'])
    await waitFor(() => expect(rows()).toEqual(['Orders', 'Returns']))
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    expect(rows()).toEqual(['Stock back', 'Orders'])
  })

  it('is taken by an ItemList, which marks the item that comes back', async () => {
    const draw: Drawn = (removal, rows) => (
      <ItemList aria-label="Tags" removal={removal}>
        {rows.map((row) => (
          <li key={row.id}><button onClick={() => removal.remove(row)}>{`Remove ${row.id}`}</button></li>
        ))}
      </ItemList>
    )
    render(<ToastProvider><Alerts draw={draw} /></ToastProvider>)
    await press('Remove Orders')
    expect(within(screen.getByRole('list', { name: 'Tags' })).getAllByRole('listitem')).toHaveLength(2)
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    expect(document.querySelector('[data-landed]')).toHaveTextContent('Remove Orders')
  })
})
