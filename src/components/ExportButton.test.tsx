import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import * as csv from '../lib/csv.js'
import { fr } from '../locales/fr.js'
import { ExportButton } from './ExportButton.js'
import { IoitiProvider } from './IoitiProvider.js'

const COLUMNS = [{ header: 'Id', value: (row: { id: string }) => row.id }]
const saved = vi.spyOn(csv, 'downloadCsv')

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 26, 10) })
  saved.mockReset().mockImplementation(() => {})
})
afterEach(() => vi.useRealTimers())

describe('ExportButton', () => {
  it('saves its rows, says it did, then is itself again, each time', () => {
    render(<ExportButton name="orders" rows={[{ id: 'IT-1' }]} columns={COLUMNS} />)
    for (const times of [1, 2]) {
      fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
      expect(saved).toHaveBeenCalledTimes(times)
      expect(saved.mock.lastCall?.[0]).toBe('orders-2026-12-26.csv')
      expect(screen.getByRole('button', { name: 'Exported' })).toBeEnabled()
      act(() => vi.advanceTimersByTime(1600))
      expect(screen.getByRole('button', { name: 'Export CSV' })).toBeInTheDocument()
    }
  })

  it('cannot be pressed without rows, and says it in the language given', () => {
    const { rerender } = render(<ExportButton name="orders" rows={[]} columns={COLUMNS} />)
    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled()
    rerender(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <ExportButton name="orders" rows={[{ id: 'IT-1' }]} columns={COLUMNS} />
      </IoitiProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }))
    expect(screen.getByRole('button', { name: 'Exporté' })).toBeInTheDocument()
  })
})
